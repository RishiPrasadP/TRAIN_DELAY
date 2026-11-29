from fastapi import APIRouter
from app.api.v1.endpoints import (
    auth,
    trains,
    stations,
    schedules,
    routes,
    predictions,
    alerts,
    admin,
    health,
    ml,
    dashboard
)

api_router = APIRouter()

api_router.include_router(health.router)
api_router.include_router(dashboard.router)
api_router.include_router(auth.router)
api_router.include_router(trains.router)
api_router.include_router(stations.router)
api_router.include_router(schedules.router)
api_router.include_router(routes.router)
api_router.include_router(predictions.router)
api_router.include_router(alerts.router)
api_router.include_router(admin.router)
api_router.include_router(ml.router)

