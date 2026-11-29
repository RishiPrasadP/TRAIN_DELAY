from abc import ABC, abstractmethod
from typing import Dict, Any, Optional
from datetime import datetime, timezone
from app.core.config import settings

class RailwayStatusProvider(ABC):
    @abstractmethod
    async def get_live_train_status(self, train_number: str) -> Dict[str, Any]:
        pass

class ExternalRailwayAPIAdapter(RailwayStatusProvider):
    """
    Adapter for real Indian Railways / CRIS-COA status feeds.
    Strictly reports UNAVAILABLE when no official credentials or endpoints exist.
    """
    def __init__(self, api_key: Optional[str] = None):
        self.api_key = api_key or settings.RAILWAY_API_KEY
        self.timeout = 5.0

    async def get_live_train_status(self, train_number: str) -> Dict[str, Any]:
        if not self.api_key:
            return {
                "provider": "CRIS_COA_GATEWAY",
                "status": "UNAVAILABLE",
                "error": "Official Indian Railways / CRIS API credentials not configured. Live external status unavailable.",
                "data": None,
                "timestamp": datetime.now(timezone.utc).isoformat()
            }
        
        # When configured, calls external railway gateway
        return {
            "provider": "CRIS_COA_GATEWAY",
            "status": "UNAVAILABLE",
            "error": "Railway API gateway endpoint pending government network clearance.",
            "data": None,
            "timestamp": datetime.now(timezone.utc).isoformat()
        }

class SyntheticDemoRailwayAdapter(RailwayStatusProvider):
    """
    Explicitly labeled demo status provider for local testing and UI workflows.
    """
    async def get_live_train_status(self, train_number: str) -> Dict[str, Any]:
        return {
            "provider": "SYNTHETIC_RAILWAY_DEMO",
            "status": "ONLINE",
            "is_synthetic_demo": True,
            "disclaimer": "Simulated Southern Railway fleet status for local demonstration.",
            "data": {
                "train_number": str(train_number),
                "current_station": "Tambaram (TBM)" if train_number == "12637" else "En-route",
                "current_speed_kmh": 72 if train_number == "12637" else 110,
                "signal_aspect": "Caution" if train_number == "12637" else "Clear",
                "observed_delay_minutes": 18.0 if train_number == "12637" else 0.0
            },
            "timestamp": datetime.now(timezone.utc).isoformat()
        }

railway_adapter = ExternalRailwayAPIAdapter()
demo_railway_adapter = SyntheticDemoRailwayAdapter()
