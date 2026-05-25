from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.incident import Incident
from app.services.analytics_service import (
    get_dashboard_summary,
    get_distribution,
    get_total_incidents,
)

router = APIRouter(prefix="/analytics", tags=["Analytics"])


@router.get("/total-incidents")
def total_incidents(db: Session = Depends(get_db)):
    # Simple KPI endpoint for dashboard summary cards.
    return {"total_incidents": get_total_incidents(db)}


@router.get("/city-distribution")
def city_distribution(db: Session = Depends(get_db)):
    # Chart-ready format: labels for chart names, data for chart values.
    return get_distribution(db, Incident.city)


@router.get("/weather-distribution")
def weather_distribution(db: Session = Depends(get_db)):
    return get_distribution(db, Incident.weather_condition)


@router.get("/road-type-distribution")
def road_type_distribution(db: Session = Depends(get_db)):
    return get_distribution(db, Incident.road_type)


@router.get("/dashboard-summary")
def dashboard_summary(db: Session = Depends(get_db)):
    return get_dashboard_summary(db)
