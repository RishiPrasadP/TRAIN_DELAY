import os
import sys
import datetime

# Add backend directory to sys.path
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.core.database import SessionLocal
from app.models.user import User
from app.models.station import Station
from app.models.train import Train
from app.models.schedule import Schedule
from app.models.historical_delay import HistoricalDelay
from app.models.weather import WeatherObservation
from app.core.security import get_password_hash

def seed_database():
    db = SessionLocal()
    print("Seeding Southern Railway Demo Corridor Database...")

    try:
        # 1. Seed Users
        admin = db.query(User).filter(User.email == "admin@railpulse.ai").first()
        if not admin:
            admin = User(
                email="admin@railpulse.ai",
                hashed_password=get_password_hash("AdminPass123!"),
                full_name="Chief Controller R. Sharma",
                role="admin",
                is_active=True,
                is_superuser=True,
            )
            db.add(admin)
            print("✓ Created default admin user: admin@railpulse.ai")

        passenger = db.query(User).filter(User.email == "passenger@railpulse.ai").first()
        if not passenger:
            passenger = User(
                email="passenger@railpulse.ai",
                hashed_password=get_password_hash("PassengerPass123!"),
                full_name="K. Ramanathan",
                role="passenger",
                is_active=True,
                is_superuser=False,
            )
            db.add(passenger)
            print("✓ Created default passenger user: passenger@railpulse.ai")
        db.commit()

        # 2. Seed Stations (Southern Railway Chennai Division Quad Corridor)
        station_data = [
            ("MAS", "Chennai Central", "MAS", "SR", 13.0827, 80.2707, 15),
            ("BBQ", "Basin Bridge Junction", "MAS", "SR", 13.0964, 80.2743, 6),
            ("MS", "Chennai Egmore", "MAS", "SR", 13.0837, 80.2607, 11),
            ("MBM", "Mambalam", "MAS", "SR", 13.0336, 80.2297, 4),
            ("GDY", "Guindy", "MAS", "SR", 13.0067, 80.2128, 4),
            ("TBM", "Tambaram", "MAS", "SR", 12.9255, 80.1258, 8),
            ("CGL", "Chengalpattu Junction", "MAS", "SR", 12.6841, 79.9836, 8),
            ("AJJ", "Arakkonam Junction", "MAS", "SR", 13.0850, 79.6677, 6),
            ("KPD", "Katpadi Junction", "MAS", "SR", 12.9692, 79.1360, 5),
            ("VM", "Villupuram Junction", "TPJ", "SR", 11.9401, 79.4861, 6),
            ("VRI", "Vriddhachalam Junction", "TPJ", "SR", 11.5173, 79.3247, 4),
            ("TPJ", "Tiruchchirappalli Junction", "TPJ", "SR", 10.7905, 78.6868, 7),
            ("DG", "Dindigul Junction", "MDU", "SR", 10.3673, 77.9803, 5),
            ("MDU", "Madurai Junction", "MDU", "SR", 9.9195, 78.1118, 8),
            ("CBE", "Coimbatore Junction", "SA", "SR", 11.0016, 76.9628, 6),
            ("MYS", "Mysuru Junction", "SBC", "SWR", 12.3160, 76.6450, 6),
            ("HWH", "Howrah Junction", "HWH", "ER", 22.5838, 88.3426, 23),
        ]

        station_map = {}
        for code, name, div, zone, lat, lon, pf in station_data:
            stn = db.query(Station).filter(Station.code == code).first()
            if not stn:
                stn = Station(
                    code=code,
                    name=name,
                    division=div,
                    zone=zone,
                    latitude=lat,
                    longitude=lon,
                    platform_count=pf,
                )
                db.add(stn)
                db.flush()
            station_map[code] = stn
        db.commit()
        print(f"✓ Seeded {len(station_map)} Southern Railway stations.")

        # 3. Seed Trains
        train_specs = [
            ("12637", "Pandian Superfast Express", "Superfast Express", "HIGH-PRIORITY", "MS", "MDU", 497.0, 110, "16 Coaches (LHB)", "WAP-7 #30412 RPM", "Chord Line DN"),
            ("20607", "Vande Bharat Express", "Vande Bharat", "TOP-PRIORITY", "MAS", "MYS", 496.0, 130, "16 Coaches (Executive/Chair)", "Trainset 16 Car", "MAS → MYS via KPD"),
            ("12675", "Kovai Superfast Express", "Superfast Express", "HIGH-PRIORITY", "MAS", "CBE", 495.0, 110, "22 Coaches (LHB)", "WAP-7 #30388 ED", "MAS → CBE via AJJ"),
            ("12007", "Mysuru Shatabdi Express", "Shatabdi Express", "HIGH-PRIORITY", "MAS", "MYS", 496.0, 130, "14 Coaches (LHB)", "WAP-7 #30219 RPM", "MAS → MYS Fast Corridor"),
            ("16127", "Guruvayur Express", "Mail / Express", "STANDARD", "MS", "VM", 159.0, 100, "24 Coaches (ICF)", "WAP-4 #22671 AJJ", "MS → GUV Mainline"),
            ("40001", "Chennai Beach - Tambaram EMU Local", "Suburban EMU", "COMMUTER", "MS", "TBM", 29.0, 80, "12 Coaches (3-Phase EMU)", "BEML 3-Phase EMU Rake", "Suburban Slow Line DN"),
            ("12842", "Coromandel Express", "Superfast Express", "HIGH-PRIORITY", "MAS", "HWH", 1662.0, 130, "22 Coaches (LHB)", "WAP-7 #30489 SRC", "East Coast Trunk UP"),
        ]

        train_map = {}
        for num, name, t_type, prio, orig, dest, dist, mps, coaches, loco, route in train_specs:
            train = db.query(Train).filter(Train.train_number == num).first()
            if not train:
                train = Train(
                    train_number=num,
                    name=name,
                    train_type=t_type,
                    priority=prio,
                    origin_station_id=station_map[orig].id,
                    destination_station_id=station_map[dest].id,
                    distance_km=dist,
                    max_mps=mps,
                    coaches_info=coaches,
                    loco_info=loco,
                    route_name=route,
                    is_active=True,
                )
                db.add(train)
                db.flush()
            train_map[num] = train
        db.commit()
        print(f"✓ Seeded {len(train_map)} corridor trains.")

        # 4. Seed Detailed Schedule Stops for 12637 (Pandian SF)
        pandian_schedule = [
            ("MS", 1, "Source", "21:40", 0.0, "4", 0, 0),
            ("MBM", 2, "21:49", "21:50", 8.0, "2", 0, 1),
            ("TBM", 3, "22:08", "22:10", 29.0, "8", 0, 2),
            ("CGL", 4, "22:38", "22:40", 56.0, "6", 0, 2),
            ("VM", 5, "00:05", "00:10", 159.0, "1", 1, 5),
            ("VRI", 6, "00:50", "00:52", 213.0, "3", 1, 2),
            ("TPJ", 7, "02:40", "02:45", 337.0, "1", 1, 5),
            ("DG", 8, "04:02", "04:05", 431.0, "2", 1, 3),
            ("MDU", 9, "05:35", "Terminus", 497.0, "3", 1, 0),
        ]
        pandian = train_map["12637"]
        for stn_code, seq, arr, dep, dist, pf, day_off, dur in pandian_schedule:
            stn = station_map[stn_code]
            sched = db.query(Schedule).filter(
                Schedule.train_id == pandian.id,
                Schedule.stop_sequence == seq
            ).first()
            if not sched:
                sched = Schedule(
                    train_id=pandian.id,
                    station_id=stn.id,
                    stop_sequence=seq,
                    scheduled_arrival=arr,
                    scheduled_departure=dep,
                    distance_from_source_km=dist,
                    platform_number=pf,
                    day_offset=day_off,
                    stop_duration_minutes=dur,
                )
                db.add(sched)
        db.commit()

        # 5. Seed Schedules for 20607 (Vande Bharat)
        vb_schedule = [
            ("MAS", 1, "Source", "05:50", 0.0, "2A", 0, 0),
            ("KPD", 2, "07:13", "07:15", 130.0, "1", 0, 2),
            ("MYS", 3, "12:20", "Terminus", 496.0, "1", 0, 0),
        ]
        vb = train_map["20607"]
        for stn_code, seq, arr, dep, dist, pf, day_off, dur in vb_schedule:
            stn = station_map[stn_code]
            sched = db.query(Schedule).filter(
                Schedule.train_id == vb.id,
                Schedule.stop_sequence == seq
            ).first()
            if not sched:
                sched = Schedule(
                    train_id=vb.id,
                    station_id=stn.id,
                    stop_sequence=seq,
                    scheduled_arrival=arr,
                    scheduled_departure=dep,
                    distance_from_source_km=dist,
                    platform_number=pf,
                    day_offset=day_off,
                    stop_duration_minutes=dur,
                )
                db.add(sched)
        db.commit()

        # 6. Seed Weather Observations (Sample/Synthetic Demo Data)
        weather_records = [
            ("MAS", 31.2, 0.0, 68.0, 14.5, "Clear Sky"),
            ("MS", 31.0, 0.0, 70.0, 12.0, "Partly Cloudy"),
            ("TBM", 29.4, 4.5, 82.0, 18.0, "Light Rain / Wet Rail"),
            ("CGL", 28.0, 16.2, 90.0, 22.0, "Heavy Rain / Wet Rail"),
            ("AJJ", 32.0, 0.0, 60.0, 10.0, "Clear"),
            ("KPD", 33.5, 0.0, 55.0, 8.0, "Sunny"),
        ]
        now = datetime.datetime.now(datetime.timezone.utc)
        for code, temp, rain, hum, wind, cond in weather_records:
            stn = station_map[code]
            obs = WeatherObservation(
                station_id=stn.id,
                observation_time=now,
                temperature_c=temp,
                rainfall_mm=rain,
                humidity_pct=hum,
                wind_speed_kmh=wind,
                condition_text=cond,
                is_wet_rail=rain > 2.0,
                source_provider="IMD_DEMO",
            )
            db.add(obs)
        db.commit()

        # 7. Seed Historical Delay Samples (Explicitly marked SYNTHETIC_DEMO)
        delays_data = [
            ("12637", "MS", 0.0, 2.0, "Clear", "Platform turnaround slack"),
            ("12637", "MBM", 4.0, 4.0, "Clear", "Commuter headway hold"),
            ("12637", "TBM", 18.0, 18.0, "Clear", "Preceding EMU headway conflict"),
            ("12637", "CGL", 12.0, 12.0, "Light Rain", "Single line speed recovery"),
            ("12637", "VM", 4.0, 4.0, "Clear", "Chord line clear green corridor"),
            ("20607", "MAS", 0.0, 0.0, "Clear", "On-time departure"),
            ("20607", "KPD", 0.0, 0.0, "Clear", "On-time green aspect"),
            ("16127", "MS", 5.0, 5.0, "Clear", "Late shunting rake"),
            ("16127", "CGL", 42.0, 42.0, "Heavy Rain", "Track circuit relay interlocking fault"),
        ]
        for num, code, arr_del, dep_del, w_cond, reason in delays_data:
            t = train_map[num]
            s = station_map[code]
            delay_rec = HistoricalDelay(
                train_id=t.id,
                station_id=s.id,
                scheduled_arrival=now,
                scheduled_departure=now,
                arrival_delay_minutes=arr_del,
                departure_delay_minutes=dep_del,
                weather_condition=w_cond,
                delay_reason=reason,
                source_type="SYNTHETIC_DEMO",
            )
            db.add(delay_rec)
        db.commit()

        print("✓ Successfully completed Southern Railway demo corridor seeding!")
    finally:
        db.close()

if __name__ == "__main__":
    seed_database()
