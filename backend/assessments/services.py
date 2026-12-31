from math import asin, cos, radians, sin, sqrt

from django.utils import timezone

from flood_events.models import FloodEvent
from weather.services import get_forecast


METHODOLOGY_VERSION = "rule-based-0.1"


def distance_km(lat1, lon1, lat2, lon2):
    """
    Calculate the approximate great-circle distance between two WGS84 points.

    This uses the Haversine formula and treats Earth as a sphere with a
    mean radius of 6,371 km. It is suitable for proximity screening, but
    is not an ellipsoidal geodesic or a measure of road/water-flow distance.

    Formula and implementation reference:
    https://www.movable-type.co.uk/scripts/latlong.html
    """
    # Mean Earth radius in kilometres, used by the spherical Haversine model.
    earth_radius_km = 6371.0
    d_lat = radians(lat2 - lat1)
    d_lon = radians(lon2 - lon1)
    value = (
        sin(d_lat / 2) ** 2
        + cos(radians(lat1)) * cos(radians(lat2)) * sin(d_lon / 2) ** 2
    )
    return 2 * earth_radius_km * asin(sqrt(value))


def _number(value):
    try:
        return float(value) if value is not None else None
    except (TypeError, ValueError):
        return None


def _weather_factor(weather):
    """
    Convert selected Open-Meteo forecast fields into a provisional screening
    factor. The rainfall thresholds and weights below are Climoris heuristics,
    not thresholds published or validated by Open-Meteo.

    Open-Meteo variable definitions and API documentation:
    https://open-meteo.com/en/docs
    """
    hourly = weather.get("hourly", {})
    rainfall_values = [_number(value) for value in hourly.get("precipitation", [])[:24]]
    rainfall_24h = sum(value for value in rainfall_values if value is not None)
    probabilities = [
        _number(value) for value in hourly.get("precipitation_probability", [])[:24]
    ]
    probability_max = max((value for value in probabilities if value is not None), default=None)
    soil_values = [
        _number(value) for value in hourly.get("soil_moisture_0_to_7cm", [])[:24]
    ]
    soil_moisture = max((value for value in soil_values if value is not None), default=None)

    if rainfall_24h >= 50:
        score = 90
    elif rainfall_24h >= 30:
        score = 75
    elif rainfall_24h >= 15:
        score = 55
    elif rainfall_24h >= 5:
        score = 35
    else:
        score = 15

    if probability_max is not None and probability_max >= 70:
        score += 10
    if soil_moisture is not None and soil_moisture >= 0.45:
        score += 5
    score = min(score, 100)

    current = weather.get("current", {})
    details = (
        f"{rainfall_24h:.1f} mm forecast precipitation over the next 24 hours"
        + (f"; peak hourly precipitation probability {probability_max:.0f}%" if probability_max is not None else "")
    )
    return {
        "name": "Forecast weather exposure",
        "score": score,
        "weight": 40,
        "impact": "high" if score >= 70 else "moderate" if score >= 35 else "low",
        "value": details,
        "explanation": "Based on the first 24 hourly forecast values returned by Open-Meteo.",
        "measurements": {
            "forecast_rainfall_next_24h_mm": round(rainfall_24h, 2),
            "maximum_precipitation_probability_percent": probability_max,
            "maximum_topsoil_moisture_m3_m3": soil_moisture,
            "current_precipitation_mm": current.get("precipitation"),
            "forecast_grid_latitude": weather.get("latitude"),
            "forecast_grid_longitude": weather.get("longitude"),
            "forecast_timezone": weather.get("timezone"),
        },
    }


def _flood_history_factor(latitude, longitude):
    """
    Find verified flood reports within a straight-line 5 km radius.

    Distances are calculated with the Haversine approximation in
    distance_km(); the radius is a Climoris screening choice, not a
    hydrological boundary.
    """
    nearby = []
    for event in FloodEvent.objects.filter(verified=True):
        distance = distance_km(latitude, longitude, event.latitude, event.longitude)
        if distance <= 5:
            nearby.append((event, distance))

    nearby.sort(key=lambda item: item[1])
    if not nearby:
        return None, []

    closest_event, closest_distance = nearby[0]
    if closest_distance <= 0.5:
        score = 95
    elif closest_distance <= 1:
        score = 80
    elif closest_distance <= 2:
        score = 60
    else:
        score = 35

    severity_adjustment = {
        "minor": 0, "moderate": 3, "severe": 7, "extreme": 10, "unknown": 0
    }.get(closest_event.severity, 0)
    score = min(100, score + severity_adjustment)

    evidence = [{
        "id": event.id,
        "title": event.title,
        "event_date": event.event_date.isoformat(),
        "severity": event.severity,
        "distance_km": round(distance, 2),
        "source_name": event.source_name,
        "source_url": event.source_url,
    } for event, distance in nearby[:10]]

    factor = {
        "name": "Documented nearby flood events",
        "score": score,
        "weight": 35,
        "impact": "high" if score >= 70 else "moderate" if score >= 40 else "low",
        "value": f"{len(nearby)} verified event(s) within 5 km; nearest is {closest_distance:.2f} km away",
        "explanation": "Uses only flood events marked verified and their recorded coordinates. Missing records do not mean flooding has never occurred.",
    }
    return factor, evidence


def _property_factor(property_data):
    score = 15
    details = []
    building_year = property_data.get("building_year")
    if building_year:
        age = max(0, timezone.now().year - int(building_year))
        if age >= 30:
            score += 20
            details.append(f"building age approximately {age} years")
        elif age >= 15:
            score += 10
            details.append(f"building age approximately {age} years")
        else:
            details.append(f"building age approximately {age} years")
    else:
        details.append("building age not supplied")

    if property_data.get("has_basement"):
        score += 20
        details.append("basement present")
    else:
        details.append("no basement reported")

    drainage = property_data.get("drainage_condition", "unknown")
    drainage_points = {"good": 5, "fair": 20, "poor": 40, "unknown": 0}
    score += drainage_points.get(drainage, 0)
    details.append(f"reported drainage condition: {drainage}")

    score = min(score, 100)
    return {
        "name": "Property characteristics",
        "score": score,
        "weight": 25,
        "impact": "high" if score >= 70 else "moderate" if score >= 40 else "low",
        "value": "; ".join(details),
        "explanation": "A provisional screening heuristic using the age, basement and self-reported drainage fields. It is not a building inspection.",
    }


def build_assessment(property_data):
    """
    Combine forecast, verified event evidence and property inputs into a
    preliminary rule-based screening index.

    The scoring thresholds and weights are provisional Climoris assumptions.
    They are not an actuarial model, calibrated flood probability, or
    externally validated underwriting standard.
    """
    latitude = float(property_data["latitude"])
    longitude = float(property_data["longitude"])
    weather = get_forecast(latitude, longitude)

    weather_factor = _weather_factor(weather)
    flood_factor, flood_evidence = _flood_history_factor(latitude, longitude)
    property_factor = _property_factor(property_data)

    factors = [weather_factor, property_factor]
    if flood_factor:
        factors.insert(1, flood_factor)

    # Renormalise weights when no verified local flood-event dataset is available.
    total_weight = sum(factor["weight"] for factor in factors)
    score = round(sum(factor["score"] * factor["weight"] for factor in factors) / total_weight)
    if score >= 80:
        level = "very_high"
    elif score >= 60:
        level = "high"
    elif score >= 30:
        level = "moderate"
    else:
        level = "low"

    limitations = [
        "This is a preliminary rule-based screening indicator, not a calibrated probability of flooding.",
        "Open-Meteo provides modelled forecast-grid data, not a street-level rainfall sensor reading.",
        "No elevation, drainage-network, building inspection or hydrological model is included in this assessment.",
        "Property condition details are supplied by the assessor and have not been independently verified.",
    ]
    if not flood_factor:
        limitations.append(
            "No verified flood-event records were found within 5 km. Historical flood evidence is unavailable, not confirmed absent."
        )

    recommendations = []
    if weather_factor["score"] >= 55:
        recommendations.append("Review the forecast rainfall outlook and monitor official weather and emergency advisories.")
    if flood_factor and flood_factor["score"] >= 60:
        recommendations.append("Request a site inspection focused on documented nearby flood locations and likely flow paths.")
    if property_data.get("has_basement"):
        recommendations.append("Inspect basement access, waterproofing and backflow protection.")
    if property_data.get("drainage_condition") in ("poor", "fair", "unknown"):
        recommendations.append("Verify on-site drainage capacity, maintenance and safe overland flow routes.")
    if not recommendations:
        recommendations.append("Complete a site inspection and collect elevation, drainage and historical flood evidence before underwriting.")
    recommendations.append("Treat this result as decision support; apply the insurer's approved underwriting rules before making a coverage decision.")

    completeness = 75 if flood_factor else 50
    if property_data.get("building_year") and property_data.get("drainage_condition") != "unknown":
        completeness += 10
    if property_data.get("has_basement") is not None:
        completeness += 5

    return {
        "risk_score": score,
        "risk_level": level,
        "weather_snapshot": weather,
        "flood_evidence": flood_evidence,
        "factor_breakdown": factors,
        "recommendations": recommendations,
        "data_completeness": min(completeness, 100),
        "methodology_version": METHODOLOGY_VERSION,
        "limitations": limitations,
    }
