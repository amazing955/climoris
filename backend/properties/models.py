from django.core.validators import MinValueValidator, MaxValueValidator
from django.db import models


class Property(models.Model):
    PROPERTY_TYPES = [
        ("residential", "Residential"),
        ("commercial", "Commercial"),
        ("mixed_use", "Mixed use"),
        ("industrial", "Industrial"),
        ("other", "Other"),
    ]
    DRAINAGE_CHOICES = [
        ("good", "Good"),
        ("fair", "Fair"),
        ("poor", "Poor"),
        ("unknown", "Unknown"),
    ]

    name = models.CharField(max_length=160)
    address = models.CharField(max_length=255)
    neighbourhood = models.CharField(max_length=120, blank=True)
    property_type = models.CharField(max_length=20, choices=PROPERTY_TYPES, default="residential")
    latitude = models.FloatField(validators=[MinValueValidator(-90), MaxValueValidator(90)])
    longitude = models.FloatField(validators=[MinValueValidator(-180), MaxValueValidator(180)])
    building_year = models.PositiveSmallIntegerField(null=True, blank=True)
    number_of_floors = models.PositiveSmallIntegerField(default=1)
    has_basement = models.BooleanField(default=False)
    drainage_condition = models.CharField(max_length=10, choices=DRAINAGE_CHOICES, default="unknown")
    notes = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return self.name
