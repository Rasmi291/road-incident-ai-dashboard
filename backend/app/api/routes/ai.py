from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.services.ai_analytics_service import generate_ai_summary

router = APIRouter(prefix="/ai", tags=["AI Analytics"])


@router.get("/summary")
def ai_summary(db: Session = Depends(get_db)):
    return generate_ai_summary(db)
