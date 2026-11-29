from typing import Optional, List
from sqlalchemy.orm import Session
from sqlalchemy import select
from app.models.import_job import DataImportJob

class ImportJobRepository:
    def get_by_id(self, db: Session, job_id: int) -> Optional[DataImportJob]:
        return db.get(DataImportJob, job_id)

    def create(self, db: Session, file_name: str, file_type: str, user_id: Optional[int] = None) -> DataImportJob:
        job = DataImportJob(
            file_name=file_name,
            file_type=file_type,
            status="PROCESSING",
            imported_by_user_id=user_id,
        )
        db.add(job)
        db.commit()
        db.refresh(job)
        return job

    def complete(
        self,
        db: Session,
        job: DataImportJob,
        total: int,
        imported: int,
        failed: int,
        errors: list,
        status: str = "COMPLETED"
    ) -> DataImportJob:
        import datetime
        job.total_rows = total
        job.imported_rows = imported
        job.failed_rows = failed
        job.error_log = errors
        job.status = status
        job.completed_at = datetime.datetime.now(datetime.timezone.utc)
        db.commit()
        db.refresh(job)
        return job

    def get_multi(self, db: Session, skip: int = 0, limit: int = 100) -> List[DataImportJob]:
        stmt = select(DataImportJob).order_by(DataImportJob.id.desc()).offset(skip).limit(limit)
        return list(db.scalars(stmt).all())

import_job_repo = ImportJobRepository()
