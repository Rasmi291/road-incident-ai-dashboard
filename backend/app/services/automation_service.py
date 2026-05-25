from datetime import UTC, datetime

from sqlalchemy import and_, func, or_, select
from sqlalchemy.orm import Session

from app.models.incident import Incident
from app.services.ai_analytics_service import generate_ai_summary
from app.services.analytics_service import get_dashboard_summary

BAD_WEATHER_TERMS = ["rain", "fog", "storm", "snow", "hail", "mist"]
LOW_LIGHT_TERMS = ["night", "low light", "dark", "dusk", "dawn"]


def _now_iso() -> str:
    return datetime.now(UTC).isoformat()


def _contains_lower(column, terms: list[str]):
    return or_(*[func.lower(column).contains(term) for term in terms])


def _count_matching(db: Session, *conditions) -> int:
    statement = select(func.count(Incident.id)).where(and_(*conditions))
    return db.scalar(statement) or 0


def _top_city_count(db: Session) -> tuple[str | None, int]:
    row = db.execute(
        select(Incident.city, func.count(Incident.id).label("total"))
        .where(Incident.city.is_not(None))
        .where(func.trim(Incident.city) != "")
        .group_by(Incident.city)
        .order_by(func.count(Incident.id).desc())
        .limit(1)
    ).first()

    if row is None:
        return None, 0

    return row[0], row.total


def build_daily_report(db: Session) -> dict:
    summary = get_dashboard_summary(db)
    ai_summary = generate_ai_summary(db)

    return {
        "workflow": "daily-road-incident-report",
        "generated_at": _now_iso(),
        "status": "success",
        "report": {
            "total_incidents": summary["total_incidents"],
            "top_affected_city": summary["top_affected_city"],
            "most_common_weather_condition": summary["most_common_weather_condition"],
            "most_common_road_type": summary["most_common_road_type"],
            "ai_summary": ai_summary.get("summary"),
            "ai_insights": ai_summary.get("insights", []),
            "ai_recommendations": ai_summary.get("recommendations", []),
            "ai_provider": ai_summary.get("provider"),
        },
    }


def detect_high_risk_alerts(db: Session) -> dict:
    total_incidents = db.scalar(select(func.count(Incident.id))) or 0
    top_city, top_city_total = _top_city_count(db)
    city_threshold = max(5, int(total_incidents * 0.4)) if total_incidents else 5

    rain_night_count = _count_matching(
        db,
        func.lower(Incident.weather_condition).contains("rain"),
        _contains_lower(Incident.light_condition, LOW_LIGHT_TERMS),
    )
    fog_low_light_count = _count_matching(
        db,
        func.lower(Incident.weather_condition).contains("fog"),
        _contains_lower(Incident.light_condition, LOW_LIGHT_TERMS),
    )
    highway_bad_weather_count = _count_matching(
        db,
        func.lower(Incident.road_type).contains("highway"),
        _contains_lower(Incident.weather_condition, BAD_WEATHER_TERMS),
    )

    alerts = [
        {
            "type": "rain_night",
            "title": "Rain + night risk pattern",
            "severity": "high" if rain_night_count >= 3 else "medium",
            "count": rain_night_count,
            "is_high_risk": rain_night_count > 0,
            "message": f"{rain_night_count} incidents occurred during rain with night or low-light conditions.",
            "recommended_action": "Increase wet-weather warnings and night patrol monitoring.",
        },
        {
            "type": "fog_low_light",
            "title": "Fog + low-light risk pattern",
            "severity": "high" if fog_low_light_count >= 3 else "medium",
            "count": fog_low_light_count,
            "is_high_risk": fog_low_light_count > 0,
            "message": f"{fog_low_light_count} incidents occurred during fog with low-light conditions.",
            "recommended_action": "Trigger visibility alerts and review lighting in affected corridors.",
        },
        {
            "type": "highway_bad_weather",
            "title": "Highway + bad weather risk pattern",
            "severity": "high" if highway_bad_weather_count >= 3 else "medium",
            "count": highway_bad_weather_count,
            "is_high_risk": highway_bad_weather_count > 0,
            "message": f"{highway_bad_weather_count} highway incidents involved bad weather.",
            "recommended_action": "Use dynamic speed warnings and targeted highway traffic monitoring.",
        },
        {
            "type": "city_concentration",
            "title": "Unusually high city concentration",
            "severity": "high" if top_city_total >= city_threshold else "low",
            "count": top_city_total,
            "city": top_city,
            "threshold": city_threshold,
            "is_high_risk": bool(top_city and top_city_total >= city_threshold),
            "message": (
                f"{top_city} has {top_city_total} incidents, meeting the alert threshold of {city_threshold}."
                if top_city and top_city_total >= city_threshold
                else "No city currently exceeds the high-concentration threshold."
            ),
            "recommended_action": "Focus enforcement, maintenance, and traffic monitoring on the top affected city.",
        },
    ]

    active_alerts = [alert for alert in alerts if alert["is_high_risk"]]

    return {
        "workflow": "road-incident-high-risk-alerts",
        "generated_at": _now_iso(),
        "status": "success",
        "summary": {
            "total_incidents": total_incidents,
            "active_alert_count": len(active_alerts),
            "has_high_risk_alerts": any(alert["severity"] == "high" for alert in active_alerts),
        },
        "alerts": active_alerts,
        "all_patterns": alerts,
    }


def build_webhook_test_response(payload: dict | None) -> dict:
    payload = payload or {}

    return {
        "workflow": "n8n-webhook-test",
        "received_at": _now_iso(),
        "status": "received",
        "message": "FastAPI received the n8n webhook test payload.",
        "payload_keys": sorted(payload.keys()),
        "payload": payload,
    }
