from typing import Any

from fastapi import APIRouter, Body, Depends
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.services.automation_service import (
    build_daily_report,
    build_webhook_test_response,
    detect_high_risk_alerts,
)

router = APIRouter(prefix="/automation", tags=["n8n Automation"])


@router.get("/daily-report")
def daily_report(db: Session = Depends(get_db)):
    return build_daily_report(db)


@router.get("/high-risk-alerts")
def high_risk_alerts(db: Session = Depends(get_db)):
    return detect_high_risk_alerts(db)


@router.post("/webhook-test")
def webhook_test(payload: dict[str, Any] | None = Body(default=None)):
    return build_webhook_test_response(payload)
