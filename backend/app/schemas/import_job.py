from datetime import datetime
from typing import Optional, List, Dict, Any
from pydantic import BaseModel

class DataImportJobOut(BaseModel):
    id: int
    file_name: str
    file_type: str
    total_rows: int
    imported_rows: int
    failed_rows: int
    status: str
    error_log: List[Dict[str, Any]]
    imported_by_user_id: Optional[int]
    created_at: datetime
    completed_at: Optional[datetime]

    class Config:
        from_attributes = True

class ImportSummary(BaseModel):
    job_id: int
    file_name: str
    status: str
    total_rows: int
    imported_rows: int
    failed_rows: int
    errors: List[Dict[str, Any]]
