from __future__ import annotations

import json
from datetime import UTC, datetime

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.core.config import settings
from app.models.incident import Incident


def _count_by(db: Session, column) -> list[dict]:
    rows = db.execute(
        select(column, func.count(Incident.id).label("total"))
        .where(column.is_not(None))
        .where(func.trim(column) != "")
        .group_by(column)
        .order_by(func.count(Incident.id).desc())
    ).all()
    return [{"label": row[0], "count": row.total} for row in rows]


def _top_label(rows: list[dict]) -> str:
    return rows[0]["label"] if rows else "No data"


def _build_analytics_snapshot(db: Session) -> dict:
    city_distribution = _count_by(db, Incident.city)
    weather_distribution = _count_by(db, Incident.weather_condition)
    road_type_distribution = _count_by(db, Incident.road_type)
    light_distribution = _count_by(db, Incident.light_condition)
    total_incidents = db.scalar(select(func.count(Incident.id))) or 0

    return {
        "total_incidents": total_incidents,
        "most_accident_prone_city": _top_label(city_distribution),
        "most_dangerous_weather_condition": _top_label(weather_distribution),
        "highest_risk_road_type": _top_label(road_type_distribution),
        "light_condition_pattern": light_distribution,
        "city_distribution": city_distribution[:8],
        "weather_distribution": weather_distribution[:8],
        "road_type_distribution": road_type_distribution[:8],
    }


def _fallback_summary(snapshot: dict) -> dict:
    city = snapshot["most_accident_prone_city"]
    weather = snapshot["most_dangerous_weather_condition"]
    road_type = snapshot["highest_risk_road_type"]

    return {
        "provider": "rules-fallback",
        "model": None,
        "generated_at": datetime.now(UTC).isoformat(),
        "summary": (
            f"{city} is currently the most accident-prone city, with {weather} conditions "
            f"and {road_type} roads showing the strongest risk signals."
        ),
        "insights": [
            f"{city} has the highest incident concentration in the uploaded dataset.",
            f"{weather} is the most common weather condition associated with incidents.",
            f"{road_type} roads should be prioritized for monitoring and prevention planning.",
            "Light-condition patterns should be reviewed to compare night and day incident exposure.",
        ],
        "recommendations": [
            "Improve street lighting in high-incident corridors.",
            "Send weather alerts before fog, rain, or low-visibility periods.",
            "Increase traffic monitoring on high-risk road types.",
            "Prioritize road maintenance where incidents repeatedly cluster.",
        ],
    }


def _build_prompt(snapshot: dict) -> str:
    return f"""
You are a senior road safety analytics assistant.

Use this aggregated incident data to generate concise, professional insights.
Do not invent cities, weather conditions, road types, or trends that are not supported by the data.
Prefer short sentences like: "Fog-related incidents are increasing on highways in Kolkata."

Analytics snapshot:
{json.dumps(snapshot, indent=2)}

Return:
- one executive summary sentence
- four concise insights covering city risk, weather risk, night/day patterns, and road type risk
- four prevention recommendations covering lighting, weather alerts, traffic monitoring, and road maintenance
"""


def _openai_summary(snapshot: dict) -> dict:
    from openai import OpenAI

    client = OpenAI(api_key=settings.openai_api_key)
    response = client.responses.create(
        model=settings.openai_model,
        input=_build_prompt(snapshot),
        text={
            "format": {
                "type": "json_schema",
                "name": "road_incident_ai_summary",
                "strict": True,
                "schema": {
                    "type": "object",
                    "additionalProperties": False,
                    "properties": {
                        "summary": {"type": "string"},
                        "insights": {
                            "type": "array",
                            "items": {"type": "string"},
                            "minItems": 4,
                            "maxItems": 4,
                        },
                        "recommendations": {
                            "type": "array",
                            "items": {"type": "string"},
                            "minItems": 4,
                            "maxItems": 4,
                        },
                    },
                    "required": ["summary", "insights", "recommendations"],
                },
            }
        },
    )
    payload = json.loads(response.output_text)

    return {
        "provider": "openai",
        "model": settings.openai_model,
        "generated_at": datetime.now(UTC).isoformat(),
        **payload,
    }


def generate_ai_summary(db: Session) -> dict:
    snapshot = _build_analytics_snapshot(db)

    if not settings.openai_api_key:
        return _fallback_summary(snapshot)

    try:
        return _openai_summary(snapshot)
    except Exception as exc:
        fallback = _fallback_summary(snapshot)
        fallback["provider"] = "rules-fallback-after-openai-error"
        fallback["error"] = str(exc)
        return fallback
