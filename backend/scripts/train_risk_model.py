from pathlib import Path
import sys

import joblib
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.ensemble import RandomForestClassifier
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder
from sqlalchemy import create_engine

BACKEND_DIR = Path(__file__).resolve().parents[1]
sys.path.append(str(BACKEND_DIR))

from app.core.config import settings
from app.services.ml_service import FEATURE_COLUMNS, create_rule_based_risk_label

PROJECT_ROOT = Path(__file__).resolve().parents[2]
MODEL_PATH = PROJECT_ROOT / "models" / "risk_model.pkl"
CSV_PATH = PROJECT_ROOT / "data" / "incidents.csv"


def load_training_data() -> pd.DataFrame:
    try:
        engine = create_engine(settings.database_url)
        df = pd.read_sql(
            "SELECT city, road_type, weather_condition, light_condition FROM incidents",
            engine,
        )
        if not df.empty:
            return df
    except Exception as exc:
        print(f"PostgreSQL load skipped: {exc}")

    if CSV_PATH.exists():
        return pd.read_csv(CSV_PATH)

    return pd.DataFrame(
        [
            ["Kolkata", "Highway", "Rain", "Night"],
            ["Kolkata", "Highway", "Fog", "Low Light"],
            ["Pune", "City Road", "Clear", "Day"],
            ["Mumbai", "Highway", "Storm", "Night"],
            ["Delhi", "Residential", "Clear", "Day"],
            ["Chennai", "Highway", "Rain", "Day"],
            ["Bengaluru", "City Road", "Mist", "Dusk"],
            ["Hyderabad", "City Road", "Clear", "Night"],
        ],
        columns=FEATURE_COLUMNS,
    )


def train_model() -> Path:
    df = load_training_data()
    df = df[FEATURE_COLUMNS].fillna("Unknown").astype(str)
    df["risk_label"] = df.apply(lambda row: create_rule_based_risk_label(row.to_dict()), axis=1)

    pipeline = Pipeline(
        steps=[
            (
                "preprocess",
                ColumnTransformer(
                    transformers=[
                        ("categorical", OneHotEncoder(handle_unknown="ignore"), FEATURE_COLUMNS)
                    ]
                ),
            ),
            (
                "classifier",
                RandomForestClassifier(
                    n_estimators=100,
                    random_state=42,
                    class_weight="balanced",
                ),
            ),
        ]
    )

    pipeline.fit(df[FEATURE_COLUMNS], df["risk_label"])
    MODEL_PATH.parent.mkdir(parents=True, exist_ok=True)
    joblib.dump(pipeline, MODEL_PATH)
    print(f"Saved risk model to {MODEL_PATH}")
    print(df["risk_label"].value_counts())
    return MODEL_PATH


if __name__ == "__main__":
    train_model()
