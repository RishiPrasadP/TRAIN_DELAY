from contextlib import asynccontextmanager
from fastapi import FastAPI, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.exceptions import RequestValidationError
from app.core.config import settings
from app.api.v1.api import api_router
from app.api.compat.legacy import legacy_router
from app.middleware.logging_middleware import LoggingMiddleware
from app.ml.model_loader import model_loader
from app.ml.predictor import predictor

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: Ensure ML models are loaded into memory once
    print(f"Initializing {settings.PROJECT_NAME} v{settings.VERSION}...")
    if not model_loader.is_loaded:
        model_loader.load_models()
    if not predictor.is_loaded:
        predictor._load_models()
    print(f"✓ ML Models status: {'READY' if model_loader.is_loaded else 'DEGRADED/DEMO'}")
    yield
    # Shutdown logic if any
    print("Shutting down RailPulse AI API...")

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description="""
# RailPulse AI Backend API
Production-grade railway delay forecasting and passenger intelligence engine for Southern Railway.

## Key Capabilities:
- **Authentication**: JWT-based authentication with bcrypt hashing and RBAC (`passenger`, `admin`, `operator`).
- **Telemetry & Schedules**: Full CRUD for trains, stations, station schedules, and corridor route search.
- **Machine Learning**: Random Forest and XGBoost regression endpoints for arrival and departure delay forecasting.
- **Alert Subscriptions**: Real-time passenger notifications with background evaluation against incoming telemetry.
- **Data Ingestion**: Multi-format CSV ingestion pipeline with row error tracking and duplicate detection.
    """,
    openapi_url=f"{settings.API_V1_STR}/openapi.json",
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan
)

# CORS Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Access Logging Middleware
app.add_middleware(LoggingMiddleware)

from fastapi.encoders import jsonable_encoder

# Custom Exception Handlers
@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    return JSONResponse(
        status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
        content={
            "detail": jsonable_encoder(exc.errors()),
            "message": "Input validation failed. Please check the request body/parameters."
        }
    )

# Include Routers
app.include_router(api_router, prefix=settings.API_V1_STR)
app.include_router(legacy_router)  # /api compatibility routes for existing React frontend

@app.get("/health", tags=["Root"])
def root_health():
    return {
        "status": "healthy",
        "service": settings.PROJECT_NAME,
        "version": settings.VERSION,
        "environment": settings.ENVIRONMENT
    }

@app.get("/", tags=["Root"])
def root():
    return {
        "service": settings.PROJECT_NAME,
        "version": settings.VERSION,
        "docs_url": "/docs",
        "api_v1_prefix": settings.API_V1_STR,
        "status": "online"
    }
