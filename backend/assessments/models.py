from django.db import models


class Assessment(models.Model):
    """Immutable snapshot of a preliminary property flood exposure assessment."""

    RISK_LEVELS = [
        ("low", "Low"),
        ("moderate", "Moderate"),
        ("high", "High"),
        ("very_high", "Very high"),
    ]

    property = models.ForeignKey("properties.Property", on_delete=models.PROTECT, related_name="assessments")
    risk_score = models.PositiveSmallIntegerField()
    risk_level = models.CharField(max_length=12, choices=RISK_LEVELS)
    property_snapshot = models.JSONField(default=dict)
    weather_snapshot = models.JSONField(default=dict)
    flood_evidence = models.JSONField(default=list)
    factor_breakdown = models.JSONField(default=list)
    recommendations = models.JSONField(default=list)
    data_completeness = models.PositiveSmallIntegerField(default=0)
    methodology_version = models.CharField(max_length=30, default="rule-based-0.1")
    limitations = models.JSONField(default=list)
    assessed_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-assessed_at"]

    def __str__(self):
        return f"Assessment #{self.pk} - {self.property.name} ({self.risk_score}/100)"
