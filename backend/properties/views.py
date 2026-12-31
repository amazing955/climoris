from rest_framework import viewsets
from rest_framework.permissions import AllowAny
from .models import Property
from .serializers import PropertySerializer


class PropertyViewSet(viewsets.ModelViewSet):
    """
    Public property CRUD endpoints for the initial open development phase.

    ModelViewSet supplies the standard list, retrieve, create, update,
    partial-update and destroy actions.
    Reference: https://www.django-rest-framework.org/api-guide/viewsets/
    """
    queryset = Property.objects.all()
    serializer_class = PropertySerializer
    permission_classes = [AllowAny]
