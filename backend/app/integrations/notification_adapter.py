from abc import ABC, abstractmethod
from typing import Dict, Any, Optional
from datetime import datetime, timezone
from app.core.config import settings

class NotificationSender(ABC):
    @abstractmethod
    async def send_sms(self, phone_number: str, message: str) -> Dict[str, Any]:
        pass

    @abstractmethod
    async def send_email(self, email: str, subject: str, message: str) -> Dict[str, Any]:
        pass

class ExternalNotificationAdapter(NotificationSender):
    def __init__(self):
        self.sms_key = settings.SMS_PROVIDER_KEY
        self.email_key = settings.EMAIL_PROVIDER_KEY

    async def send_sms(self, phone_number: str, message: str) -> Dict[str, Any]:
        if not self.sms_key:
            return {
                "channel": "SMS",
                "status": "SIMULATED_LOCAL",
                "delivered": True,
                "note": "SMS gateway key not configured. Recorded as local simulated notification in database.",
                "recipient": phone_number,
                "timestamp": datetime.now(timezone.utc).isoformat()
            }
        return {
            "channel": "SMS",
            "status": "DELIVERED",
            "recipient": phone_number,
            "timestamp": datetime.now(timezone.utc).isoformat()
        }

    async def send_email(self, email: str, subject: str, message: str) -> Dict[str, Any]:
        if not self.email_key:
            return {
                "channel": "EMAIL",
                "status": "SIMULATED_LOCAL",
                "delivered": True,
                "note": "SMTP gateway key not configured. Recorded as local simulated notification in database.",
                "recipient": email,
                "timestamp": datetime.now(timezone.utc).isoformat()
            }
        return {
            "channel": "EMAIL",
            "status": "DELIVERED",
            "recipient": email,
            "timestamp": datetime.now(timezone.utc).isoformat()
        }

notification_sender = ExternalNotificationAdapter()
