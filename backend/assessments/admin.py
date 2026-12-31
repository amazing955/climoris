from django.contrib import admin
from .models import Assessment


@admin.register(Assessment)
class AssessmentAdmin(admin.ModelAdmin):
    list_display = ("id", "property", "risk_score", "risk_level", "data_completeness", "assessed_at")
    list_filter = ("risk_level", "methodology_version", "assessed_at")
    search_fields = ("property__name", "property__address", "property__neighbourhood")
    readonly_fields = (
        "risk_score", "risk_level", "property_snapshot", "weather_snapshot",
        "flood_evidence", "factor_breakdown", "recommendations",
        "data_completeness", "methodology_version", "limitations", "assessed_at",
    )
