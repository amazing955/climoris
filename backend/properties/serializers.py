from rest_framework import serializers
from .models import Property


class PropertySerializer(serializers.ModelSerializer):
    class Meta:
        model = Property
        fields = [
            "id", "name", "address", "neighbourhood", "property_type",
            "latitude", "longitude", "building_year", "number_of_floors",
            "has_basement", "drainage_condition", "notes", "created_at", "updated_at",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]

    def validate_number_of_floors(self, value):
        if value < 1:
            raise serializers.ValidationError("A property must have at least one floor.")
        return value

    def validate_building_year(self, value):
        if value is not None and value < 1800:
            raise serializers.ValidationError("Enter a valid building construction year.")
        return value
