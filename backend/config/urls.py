from django.contrib import admin
from django.urls import path, include
from rest_framework.decorators import api_view
from rest_framework.response import Response
from drf_spectacular.utils import extend_schema, OpenApiTypes
from drf_spectacular.views import SpectacularAPIView, SpectacularSwaggerView


@extend_schema(responses={200: OpenApiTypes.OBJECT})
@api_view(["GET"])
def api_health(request):
    return Response({"status": "ok", "service": "Climoris API", "version": "1.0.0"})


urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/health/", api_health, name="api-health"),
    path("api/properties/", include("properties.urls")),
    path("api/weather/", include("weather.urls")),
    path("api/assessments/", include("assessments.urls")),
    path("api/schema/", SpectacularAPIView.as_view(), name="schema"),
    path("api/docs/", SpectacularSwaggerView.as_view(url_name="schema"), name="swagger-ui"),
]
