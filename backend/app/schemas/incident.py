from datetime import date

from pydantic import BaseModel, ConfigDict, Field


class IncidentBase(BaseModel):
    incident_id: str | None = Field(default=None, max_length=100)
    city: str | None = Field(default=None, max_length=100)
    road_type: str | None = Field(default=None, max_length=100)
    weather_condition: str | None = Field(default=None, max_length=100)
    light_condition: str | None = Field(default=None, max_length=100)
    incident_date: date | None = None
    location: str = Field(min_length=1, max_length=255)
    severity: str | None = Field(default=None, max_length=50)
    weather: str | None = Field(default=None, max_length=100)
    road_condition: str | None = Field(default=None, max_length=100)
    vehicles_involved: int | None = Field(default=None, ge=0)
    injuries: int | None = Field(default=None, ge=0)
    fatalities: int | None = Field(default=None, ge=0)
    latitude: float | None = Field(default=None, ge=-90, le=90)
    longitude: float | None = Field(default=None, ge=-180, le=180)


class IncidentCreate(IncidentBase):
    pass


class IncidentRead(IncidentBase):
    id: int

    model_config = ConfigDict(from_attributes=True)
