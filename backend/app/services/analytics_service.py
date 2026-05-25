from sqlalchemy import Select, func, select
from sqlalchemy.orm import Session

from app.models.incident import Incident


def get_total_incidents(db: Session) -> int:
    """Count every incident row stored in the database."""
    statement = select(func.count(Incident.id))
    return db.scalar(statement) or 0


def _distribution_statement(column) -> Select:
    # Group by one column and count records in each group.
    # NULL/blank values are filtered out so charts show meaningful labels.
    return (
        select(column, func.count(Incident.id).label("total"))
        .where(column.is_not(None))
        .where(func.trim(column) != "")
        .group_by(column)
        .order_by(func.count(Incident.id).desc())
    )


def get_distribution(db: Session, column) -> dict:
    rows = db.execute(_distribution_statement(column)).all()
    labels = [row[0] for row in rows]
    data = [row.total for row in rows]

    return {
        "labels": labels,
        "data": data,
        "items": [
            {"label": label, "count": count}
            for label, count in zip(labels, data, strict=False)
        ],
    }


def get_top_value(db: Session, column) -> str | None:
    row = db.execute(_distribution_statement(column).limit(1)).first()
    if row is None:
        return None
    return row[0]


def get_dashboard_summary(db: Session) -> dict:
    return {
        "total_incidents": get_total_incidents(db),
        "top_affected_city": get_top_value(db, Incident.city),
        "most_common_weather_condition": get_top_value(db, Incident.weather_condition),
        "most_common_road_type": get_top_value(db, Incident.road_type),
    }
