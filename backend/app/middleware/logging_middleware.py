import time
import logging
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.requests import Request
from starlette.responses import Response

logger = logging.getLogger("railpulse.access")
logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(name)s: %(message)s")

class LoggingMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        start_time = time.time()
        client_host = request.client.host if request.client else "unknown"
        path = request.url.path
        method = request.method

        response = await call_next(request)
        process_time_ms = round((time.time() - start_time) * 1000, 2)

        # Log request without sensitive query params or headers
        logger.info(
            f"{method} {path} - {response.status_code} ({process_time_ms}ms) from {client_host}"
        )
        response.headers["X-Process-Time-Ms"] = str(process_time_ms)
        return response
