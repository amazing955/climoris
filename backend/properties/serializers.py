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
