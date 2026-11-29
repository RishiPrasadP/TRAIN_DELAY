from abc import ABC, abstractmethod
from typing import Dict, Any, Optional
from datetime import datetime, timezone
import httpx
from app.core.config import settings

class WeatherProvider(ABC):
    @abstractmethod
    async def get_station_weather(self, station_code: str, lat: Optional[float] = None, lon: Optional[float] = None) -> Dict[str, Any]:
        pass

class OpenWeatherMapAdapter(WeatherProvider):
    """
    Adapter for real external weather provider (OpenWeatherMap).
    If no API key is provided, returns explicit UNAVAILABLE state rather than fabricating data.
    """
    def __init__(self, api_key: Optional[str] = None):
        self.api_key = api_key or settings.WEATHER_API_KEY
        self.base_url = "https://api.openweathermap.org/data/2.5/weather"
        self.timeout = 5.0

    async def get_station_weather(self, station_code: str, lat: Optional[float] = None, lon: Optional[float] = None) -> Dict[str, Any]:
        if not self.api_key:
            return {
                "provider": "OpenWeatherMap",
                "status": "UNAVAILABLE",
                "error": "No external weather API credentials configured. Operating in local demo mode.",
                "data": None,
                "timestamp": datetime.now(timezone.utc).isoformat()
            }

        if lat is None or lon is None:
            return {
                "provider": "OpenWeatherMap",
                "status": "UNAVAILABLE",
                "error": f"Coordinates not provided for station {station_code}.",
                "data": None,
                "timestamp": datetime.now(timezone.utc).isoformat()
            }

        try:
            async with httpx.AsyncClient(timeout=self.timeout) as client:
                res = await client.get(
                    self.base_url,
                    params={"lat": lat, "lon": lon, "appid": self.api_key, "units": "metric"}
                )
                if res.status_code == 200:
                    data = res.json()
                    temp = data.get("main", {}).get("temp", 30.0)
                    rain = data.get("rain", {}).get("1h", 0.0)
                    return {
                        "provider": "OpenWeatherMap",
                        "status": "ONLINE",
                        "data": {
                            "temperature_c": temp,
                            "rainfall_mm": rain,
                            "condition": data.get("weather", [{}])[0].get("description", "Normal"),
                            "is_wet_rail": rain > 2.0,
                        },
                        "timestamp": datetime.now(timezone.utc).isoformat()
                    }
                else:
                    return {
                        "provider": "OpenWeatherMap",
                        "status": "ERROR",
                        "error": f"Provider responded with status {res.status_code}",
                        "data": None,
                        "timestamp": datetime.now(timezone.utc).isoformat()
                    }
        except httpx.TimeoutException:
            return {
                "provider": "OpenWeatherMap",
                "status": "TIMEOUT",
                "error": "External weather provider timed out after 5.0 seconds.",
                "data": None,
                "timestamp": datetime.now(timezone.utc).isoformat()
            }
        except Exception as e:
            return {
                "provider": "OpenWeatherMap",
                "status": "ERROR",
                "error": str(e),
                "data": None,
                "timestamp": datetime.now(timezone.utc).isoformat()
            }

class SyntheticDemoWeatherAdapter(WeatherProvider):
    """
    Explicitly labeled demo weather provider for development and testing.
    """
    async def get_station_weather(self, station_code: str, lat: Optional[float] = None, lon: Optional[float] = None) -> Dict[str, Any]:
        return {
            "provider": "SYNTHETIC_IMD_DEMO",
            "status": "ONLINE",
            "is_synthetic_demo": True,
            "disclaimer": "Simulated Southern Railway weather telemetry. Not live IMD data.",
            "data": {
                "station_code": station_code.upper(),
                "temperature_c": 31.0,
                "rainfall_mm": 4.5 if station_code.upper() in ["TBM", "CGL"] else 0.0,
                "condition": "Light Rain / Wet Rail" if station_code.upper() in ["TBM", "CGL"] else "Clear Sky",
                "is_wet_rail": station_code.upper() in ["TBM", "CGL"]
            },
            "timestamp": datetime.now(timezone.utc).isoformat()
        }

weather_adapter = OpenWeatherMapAdapter()
demo_weather_adapter = SyntheticDemoWeatherAdapter()
