from datetime import datetime
from typing import Optional
from pydantic import BaseModel, Field

class AlertSubscriptionBase(BaseModel):
    train_number: str = Field(..., description="Train number to monitor, e.g. 12637")
    station_code: Optional[str] = None
    delay_threshold_minutes: Optional[int] = Field(15, ge=1, le=180)
    notification_channel: Optional[str] = Field("in_app", pattern="^(in_app|email|sms)$")
    phone_number: Optional[str] = None
    email: Optional[str] = None

class AlertSubscriptionCreate(AlertSubscriptionBase):
    pass

class AlertSubscriptionOut(BaseModel):
    id: int
    user_id: int
    train_id: int
    train_number: str
    train_name: str
    station_id: Optional[int] = None
    delay_threshold_minutes: int
    notification_channel: str
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True

class NotificationLogOut(BaseModel):
    id: int
    train_number: str
    channel: str
    title: str
    message: str
    status: str
    sent_at: datetime

    class Config:
        from_attributes = True

class EvaluateAlertsResult(BaseModel):
    evaluated_subscriptions: int
    notifications_triggered: int
    notifications_skipped: int
    timestamp: str
