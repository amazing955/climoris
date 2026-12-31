from django.core.validators import MaxValueValidator, MinValueValidator
from django.db import models


class FloodEvent(models.Model):
    """A documented flood occurrence with source provenance."""

    SEVERITY_CHOICES = [
        ("minor", "Minor"),
        ("moderate", "Moderate"),
        ("severe", "Severe"),
        ("extreme", "Extreme"),
        ("unknown", "Unknown"),
    ]

    title = models.CharField(max_length=180)
    description = models.TextField(blank=True)
    event_date = models.DateField()
    latitude = models.FloatField(validators=[MinValueValidator(-90), MaxValueValidator(90)])
    longitude = models.FloatField(validators=[MinValueValidator(-180), MaxValueValidator(180)])
    severity = models.CharField(max_length=12, choices=SEVERITY_CHOICES, default="unknown")
    source_name = models.CharField(max_length=180)
    source_url = models.URLField(blank=True)
    verified = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-event_date", "title"]

    def __str__(self):
        return f"{self.title} ({self.event_date})"
