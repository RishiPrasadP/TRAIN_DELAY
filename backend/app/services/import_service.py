import csv
import io
import datetime
from typing import Optional, Tuple, List, Dict, Any
from sqlalchemy.orm import Session
from app.models.station import Station
from app.models.train import Train
from app.models.historical_delay import HistoricalDelay
from app.models.weather import WeatherObservation
from app.repositories.station_repo import station_repo
from app.repositories.train_repo import train_repo
from app.repositories.import_job_repo import import_job_repo
from app.schemas.import_job import ImportSummary

class ImportService:
    def import_csv(
        self,
        db: Session,
        file_name: str,
        content: str,
        dataset_type: str,
        user_id: Optional[int] = None
    ) -> ImportSummary:
        job = import_job_repo.create(db, file_name=file_name, file_type="csv", user_id=user_id)
        
        f = io.StringIO(content)
        reader = csv.DictReader(f)
        
        total_rows = 0
        imported_rows = 0
        failed_rows = 0
        errors: List[Dict[str, Any]] = []

        if not reader.fieldnames:
            import_job_repo.complete(db, job, 0, 0, 1, [{"row": 0, "error": "Empty CSV or missing header"}], "FAILED")
            return ImportSummary(
                job_id=job.id,
                file_name=file_name,
                status="FAILED",
                total_rows=0,
                imported_rows=0,
                failed_rows=1,
                errors=[{"row": 0, "error": "Empty CSV or missing header"}]
            )

        headers = [h.strip().lower() for h in reader.fieldnames]

        for row_idx, row in enumerate(reader, start=1):
            total_rows += 1
            # Normalize row keys to lowercase
            clean_row = {k.strip().lower(): (v.strip() if v else "") for k, v in row.items() if k}
            
            try:
                if dataset_type == "stations":
                    self._process_station_row(db, clean_row)
                elif dataset_type == "trains":
                    self._process_train_row(db, clean_row)
                elif dataset_type == "historical_delays":
                    self._process_delay_row(db, clean_row)
                elif dataset_type == "weather":
                    self._process_weather_row(db, clean_row)
                else:
                    raise ValueError(f"Unsupported dataset_type '{dataset_type}'")
                imported_rows += 1
            except Exception as e:
                failed_rows += 1
                errors.append({
                    "row": row_idx,
                    "data": {k: v for k, v in clean_row.items() if v},
                    "reason": str(e)
                })

        status_val = "COMPLETED" if failed_rows == 0 else ("PARTIAL" if imported_rows > 0 else "FAILED")
        import_job_repo.complete(db, job, total_rows, imported_rows, failed_rows, errors, status_val)

        return ImportSummary(
            job_id=job.id,
            file_name=file_name,
            status=status_val,
            total_rows=total_rows,
            imported_rows=imported_rows,
            failed_rows=failed_rows,
            errors=errors[:50]  # cap preview
        )

    def _process_station_row(self, db: Session, row: Dict[str, str]):
        code = row.get("code") or row.get("station_code")
        name = row.get("name") or row.get("station_name")
        if not code or not name:
            raise ValueError("Missing required fields: 'code' and 'name'")
        
        code = code.upper().strip()
        existing = station_repo.get_by_code(db, code)
        if existing:
            # Duplicate update
            existing.name = name.strip()
            db.commit()
            return

        stn = Station(
            code=code,
            name=name.strip(),
            division=row.get("division", "MAS").upper(),
            zone=row.get("zone", "SR").upper(),
            latitude=float(row["latitude"]) if row.get("latitude") else None,
            longitude=float(row["longitude"]) if row.get("longitude") else None,
            platform_count=int(row.get("platform_count", 4)),
        )
        db.add(stn)
        db.commit()

    def _process_train_row(self, db: Session, row: Dict[str, str]):
        number = row.get("train_number") or row.get("number")
        name = row.get("name") or row.get("train_name")
        origin_code = row.get("origin_station_code") or row.get("origin")
        dest_code = row.get("destination_station_code") or row.get("destination")

        if not number or not name or not origin_code or not dest_code:
            raise ValueError("Missing required train fields (train_number, name, origin, destination)")

        origin_stn = station_repo.get_by_code(db, origin_code)
        dest_stn = station_repo.get_by_code(db, dest_code)
        if not origin_stn:
            raise ValueError(f"Origin station code '{origin_code}' does not exist.")
        if not dest_stn:
            raise ValueError(f"Destination station code '{dest_code}' does not exist.")

        existing = train_repo.get_by_number(db, number)
        if existing:
            existing.name = name
            existing.origin_station_id = origin_stn.id
            existing.destination_station_id = dest_stn.id
            db.commit()
            return

        train = Train(
            train_number=number.strip(),
            name=name.strip(),
            train_type=row.get("train_type", "Superfast Express"),
            priority=row.get("priority", "STANDARD"),
            origin_station_id=origin_stn.id,
            destination_station_id=dest_stn.id,
            distance_km=float(row.get("distance_km", 0.0)),
            max_mps=int(row.get("max_mps", 110)),
            coaches_info=row.get("coaches_info", "16 Coaches (LHB)"),
            loco_info=row.get("loco_info", "WAP-7 RPM"),
            route_name=row.get("route_name", "Mainline"),
        )
        db.add(train)
        db.commit()

    def _process_delay_row(self, db: Session, row: Dict[str, str]):
        train_num = row.get("train_number")
        stn_code = row.get("station_code")
        if not train_num or not stn_code:
            raise ValueError("Missing train_number or station_code")

        train = train_repo.get_by_number(db, train_num)
        stn = station_repo.get_by_code(db, stn_code)
        if not train:
            raise ValueError(f"Train '{train_num}' not found.")
        if not stn:
            raise ValueError(f"Station '{stn_code}' not found.")

        # Parse delays or calculate from scheduled vs actual
        arr_delay = float(row.get("arrival_delay_minutes", 0.0))
        dep_delay = float(row.get("departure_delay_minutes", 0.0))

        delay_record = HistoricalDelay(
            train_id=train.id,
            station_id=stn.id,
            arrival_delay_minutes=arr_delay,
            departure_delay_minutes=dep_delay,
            weather_condition=row.get("weather_condition", "Clear"),
            delay_reason=row.get("delay_reason", "Normal Operation"),
            source_type=row.get("source_type", "SYNTHETIC_DEMO"),
        )
        db.add(delay_record)
        db.commit()

    def _process_weather_row(self, db: Session, row: Dict[str, str]):
        stn_code = row.get("station_code")
        if not stn_code:
            raise ValueError("Missing station_code")
        stn = station_repo.get_by_code(db, stn_code)
        if not stn:
            raise ValueError(f"Station '{stn_code}' not found.")

        obs = WeatherObservation(
            station_id=stn.id,
            observation_time=datetime.datetime.now(datetime.timezone.utc),
            temperature_c=float(row.get("temperature_c", 28.0)),
            rainfall_mm=float(row.get("rainfall_mm", 0.0)),
            humidity_pct=float(row.get("humidity_pct", 65.0)),
            wind_speed_kmh=float(row.get("wind_speed_kmh", 12.0)),
            condition_text=row.get("condition_text", "Clear / Normal"),
            is_wet_rail=float(row.get("rainfall_mm", 0.0)) > 2.0,
            source_provider=row.get("source_provider", "IMD_DEMO"),
        )
        db.add(obs)
        db.commit()

import_service = ImportService()
