from django.db import transaction
from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView
from drf_spectacular.utils import extend_schema, OpenApiResponse

from properties.models import Property
from properties.serializers import PropertySerializer
from .models import Assessment
from .serializers import AssessmentRequestSerializer, AssessmentSerializer
from .services import build_assessment


class AssessmentListCreateView(APIView):
    permission_classes = [AllowAny]

    @extend_schema(
        responses={200: AssessmentSerializer(many=True)},
        description="Returns the most recent 50 saved property assessments.",
    )
    def get(self, request):
        assessments = Assessment.objects.select_related("property")[:50]
        return Response(AssessmentSerializer(assessments, many=True).data)

    @extend_schema(
        request=AssessmentRequestSerializer,
        responses={
            201: AssessmentSerializer,
            400: OpenApiResponse(description="Invalid property information."),
            502: OpenApiResponse(description="Weather provider unavailable."),
        },
        description=(
            "Creates a property from the submitted form, retrieves Open-Meteo forecast data, "
            "checks verified flood events within 5 km, calculates a preliminary rule-based "
            "screening score and saves the assessment."
        ),
    )
    def post(self, request):
        serializer = AssessmentRequestSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        property_data = serializer.validated_data["property"]

        # Fetch external weather and calculate factors before writing database records.
        result = build_assessment(property_data)

        # Keep property creation and assessment creation in one database
        # transaction: if either write fails, Django rolls both back.
        # Django transaction documentation:
        # https://docs.djangoproject.com/en/5.2/topics/db/transactions/
        with transaction.atomic():
            property_record = Property.objects.create(**property_data)
            assessment = Assessment.objects.create(
                property=property_record,
                property_snapshot=PropertySerializer(property_record).data,
                **result,
            )

        return Response(
            AssessmentSerializer(assessment).data,
            status=status.HTTP_201_CREATED,
        )


class AssessmentDetailView(APIView):
    permission_classes = [AllowAny]

    @extend_schema(responses={200: AssessmentSerializer})
    def get(self, request, assessment_id):
        assessment = get_object_or_404(
            Assessment.objects.select_related("property"),
            pk=assessment_id,
        )
        return Response(AssessmentSerializer(assessment).data)
