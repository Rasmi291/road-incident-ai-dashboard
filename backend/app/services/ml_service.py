from functools import lru_cache
from pathlib import Path

import joblib
import pandas as pd

FEATURE_COLUMNS = ["city", "road_type", "weather_condition", "light_condition"]
PROJECT_ROOT = Path(__file__).resolve().parents[3]
MODEL_PATH = PROJECT_ROOT / "models" / "risk_model.pkl"

BAD_WEATHER = {"rain", "fog", "storm", "snow", "hail", "mist"}
LOW_LIGHT = {"night", "low light", "dark", "dusk", "dawn"}


def _clean(value: str) -> str:
    return value.strip().lower()


def create_rule_based_risk_label(row: dict) -> str:
    weather = _clean(str(row.get("weather_condition", "")))
    light = _clean(str(row.get("light_condition", "")))
    road_type = _clean(str(row.get("road_type", "")))

    if "rain" in weather and any(term in light for term in LOW_LIGHT):
        return "High Risk"

    if "fog" in weather and any(term in light for term in LOW_LIGHT):
        return "High Risk"

    if "highway" in road_type and any(term in weather for term in BAD_WEATHER):
        return "High Risk"

    if any(term in weather for term in BAD_WEATHER):
        return "Medium Risk"

    return "Low Risk"


def build_prediction_explanation(payload: dict, risk_level: str, model_source: str) -> str:
    weather = payload["weather_condition"]
    light = payload["light_condition"]
    road_type = payload["road_type"]
    city = payload["city"]

    if risk_level == "High Risk":
        return (
            f"{city} is predicted as high risk because {weather} conditions, "
            f"{light} lighting, and {road_type} road context match known risky patterns."
        )

    if risk_level == "Medium Risk":
        return (
            f"{city} shows moderate risk because weather or road conditions may increase incident probability. "
            f"Prediction source: {model_source}."
        )

    return f"{city} is predicted as lower risk for the provided conditions. Prediction source: {model_source}."


@lru_cache
def load_risk_model():
    if not MODEL_PATH.exists():
        return None
    return joblib.load(MODEL_PATH)


def predict_risk(payload: dict) -> dict:
    model = load_risk_model()
    model_source = "trained-model" if model is not None else "rule-based-fallback"

    if model is None:
        risk_level = create_rule_based_risk_label(payload)
        confidence = 0.78 if risk_level == "High Risk" else 0.68
    else:
        input_df = pd.DataFrame([payload], columns=FEATURE_COLUMNS)
        risk_level = model.predict(input_df)[0]

        if hasattr(model, "predict_proba"):
            probabilities = model.predict_proba(input_df)[0]
            confidence = float(max(probabilities))
        else:
            confidence = 0.7

    return {
        "predicted_risk_level": risk_level,
        "confidence": round(confidence, 3),
        "explanation": build_prediction_explanation(payload, risk_level, model_source),
    }
