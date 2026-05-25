from pydantic import BaseModel, Field


class RiskPredictionRequest(BaseModel):
    city: str = Field(min_length=1, max_length=100)
    road_type: str = Field(min_length=1, max_length=100)
    weather_condition: str = Field(min_length=1, max_length=100)
    light_condition: str = Field(min_length=1, max_length=100)


class RiskPredictionResponse(BaseModel):
    predicted_risk_level: str
    confidence: float
    explanation: str
