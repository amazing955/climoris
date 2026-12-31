from rest_framework.decorators import api_view
from rest_framework.response import Response
from drf_spectacular.utils import extend_schema, OpenApiParameter, OpenApiTypes
from .services import get_forecast


@extend_schema(
    parameters=[
        OpenApiParameter('latitude', OpenApiTypes.NUMBER, required=True, location=OpenApiParameter.QUERY),
        OpenApiParameter('longitude', OpenApiTypes.NUMBER, required=True, location=OpenApiParameter.QUERY),
    ],
    responses={200: OpenApiTypes.OBJECT},
    description='Returns a three-day forecast from the Open-Meteo forecast grid. This is not a street-level sensor reading.',
)
@api_view(['GET'])
def forecast(request):
    latitude = request.query_params.get('latitude')
    longitude = request.query_params.get('longitude')
    if latitude is None or longitude is None:
        from rest_framework.exceptions import ValidationError
        raise ValidationError({'coordinates': 'Both latitude and longitude query parameters are required.'})
    return Response(get_forecast(latitude, longitude))
