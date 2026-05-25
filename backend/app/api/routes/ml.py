from fastapi import APIRouter

from app.schemas.ml import RiskPredictionRequest, RiskPredictionResponse
from app.services.ml_service import predict_risk

router = APIRouter(prefix="/ml", tags=["Machine Learning"])


@router.post("/predict-risk", response_model=RiskPredictionResponse)
def predict_incident_risk(payload: RiskPredictionRequest):
    return predict_risk(payload.model_dump())
