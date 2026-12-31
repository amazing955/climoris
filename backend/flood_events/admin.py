from django.contrib import admin
from .models import FloodEvent


@admin.register(FloodEvent)
class FloodEventAdmin(admin.ModelAdmin):
    list_display = ("title", "event_date", "severity", "source_name", "verified")
    list_filter = ("severity", "verified", "event_date")
    search_fields = ("title", "description", "source_name")
    ordering = ("-event_date",)
