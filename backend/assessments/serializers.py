from rest_framework import serializers

from properties.serializers import PropertySerializer
from .models import Assessment


class AssessmentRequestSerializer(serializers.Serializer):
    property = PropertySerializer()

    def validate_property(self, value):
        if value.get("building_year") and value["building_year"] > 2100:
            raise serializers.ValidationError("Building year cannot be in the future.")
        return value


class AssessmentSerializer(serializers.ModelSerializer):
    property = PropertySerializer(read_only=True)

    class Meta:
        model = Assessment
        fields = [
            "id", "property", "risk_score", "risk_level", "property_snapshot",
            "weather_snapshot", "flood_evidence", "factor_breakdown",
            "recommendations", "data_completeness", "methodology_version",
            "limitations", "assessed_at",
        ]
