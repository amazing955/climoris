import requests
from django.conf import settings
from rest_framework.exceptions import APIException, ValidationError


class WeatherProviderError(APIException):
    status_code = 502
    default_detail = 'The weather provider is temporarily unavailable.'
    default_code = 'weather_provider_error'


def get_forecast(latitude, longitude):
    """
    Fetch modelled forecast-grid data from Open-Meteo for supplied coordinates.

    API endpoint, parameters, variable definitions and response format:
    https://open-meteo.com/en/docs

    Returned coordinates identify the provider's forecast grid cell; they
    should not be described as a street-level weather-station observation.
    """
    try:
        latitude = float(latitude)
        longitude = float(longitude)
    except (TypeError, ValueError):
        raise ValidationError({'coordinates': 'Latitude and longitude must be numbers.'})

    if not -90 <= latitude <= 90 or not -180 <= longitude <= 180:
        raise ValidationError({'coordinates': 'Coordinates are outside valid geographic ranges.'})

    # Request only variables used by the current assessment workflow.
    # Open-Meteo API documentation: https://open-meteo.com/en/docs
    params = {
        'latitude': latitude,
        'longitude': longitude,
        'current': 'temperature_2m,relative_humidity_2m,precipitation,weather_code',
        'hourly': 'precipitation,precipitation_probability,soil_moisture_0_to_7cm',
        'forecast_days': 3,
        'timezone': 'Africa/Kampala',
    }

    try:
        response = requests.get(settings.OPEN_METEO_BASE_URL, params=params, timeout=12)
        response.raise_for_status()
        return response.json()
    except requests.RequestException as exc:
        raise WeatherProviderError() from exc
