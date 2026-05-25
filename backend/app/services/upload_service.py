from io import BytesIO
from pathlib import Path

import pandas as pd
from fastapi import HTTPException, UploadFile

from app.models.incident import Incident

REQUIRED_COLUMNS = [
    "incident_id",
    "city",
    "road_type",
    "weather_condition",
    "light_condition",
]


def read_incident_file(file: UploadFile) -> pd.DataFrame:
    extension = Path(file.filename or "").suffix.lower()
    contents = file.file.read()

    if not contents:
        raise HTTPException(status_code=400, detail="Uploaded file is empty.")

    if extension == ".csv":
        return pd.read_csv(BytesIO(contents))

    if extension == ".xlsx":
        return pd.read_excel(BytesIO(contents))

    raise HTTPException(
        status_code=400,
        detail="Unsupported file type. Please upload a .csv or .xlsx file.",
    )


def validate_required_columns(df: pd.DataFrame) -> None:
    df.columns = [str(column).strip() for column in df.columns]
    missing_columns = [column for column in REQUIRED_COLUMNS if column not in df.columns]

    if missing_columns:
        raise HTTPException(
            status_code=400,
            detail=f"Missing required columns: {', '.join(missing_columns)}",
        )


def build_incidents_from_dataframe(df: pd.DataFrame) -> list[Incident]:
    incidents = []
    upload_df = df[REQUIRED_COLUMNS].where(pd.notnull(df[REQUIRED_COLUMNS]), None)

    for row in upload_df.to_dict(orient="records"):
        city = row.get("city")
        incidents.append(
            Incident(
                incident_id=str(row.get("incident_id")) if row.get("incident_id") is not None else None,
                city=city,
                road_type=row.get("road_type"),
                weather_condition=row.get("weather_condition"),
                light_condition=row.get("light_condition"),
                location=city or "Unknown",
                weather=row.get("weather_condition"),
            )
        )

    return incidents
