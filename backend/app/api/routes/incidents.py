from fastapi import APIRouter, Depends, File, Query, UploadFile
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.models.incident import Incident
from app.schemas.incident import IncidentCreate, IncidentRead
from app.services.upload_service import (
    build_incidents_from_dataframe,
    read_incident_file,
    validate_required_columns,
)

router = APIRouter(prefix="/incidents", tags=["Incidents"])


@router.post("/", response_model=IncidentRead, status_code=201)
def create_incident(payload: IncidentCreate, db: Session = Depends(get_db)):
    incident = Incident(**payload.model_dump())
    db.add(incident)
    db.commit()
    db.refresh(incident)
    return incident


@router.post("/upload")
def upload_incidents(file: UploadFile = File(...), db: Session = Depends(get_db)):
    df = read_incident_file(file)
    validate_required_columns(df)

    incidents = build_incidents_from_dataframe(df)
    db.add_all(incidents)
    db.commit()

    return {
        "message": "Incident file uploaded successfully.",
        "rows_inserted": len(incidents),
    }


@router.get("/", response_model=list[IncidentRead])
def list_incidents(
    db: Session = Depends(get_db),
    limit: int = Query(default=50, ge=1, le=500),
    offset: int = Query(default=0, ge=0),
):
    statement = select(Incident).order_by(Incident.id.desc()).offset(offset).limit(limit)
    return db.scalars(statement).all()
