from datetime import date
from unittest.mock import patch

from django.test import TestCase
from rest_framework.test import APIClient

from flood_events.models import FloodEvent
from properties.models import Property
from .models import Assessment


MOCK_FORECAST = {
    "latitude": 0.35,
    "longitude": 32.58,
    "timezone": "Africa/Kampala",
    "current": {
        "temperature_2m": 25,
        "relative_humidity_2m": 80,
        "precipitation": 1.2,
        "weather_code": 61,
    },
    "hourly": {
        "time": [f"2026-12-31T{hour:02d}:00" for hour in range(24)],
        "precipitation": [2.0] * 24,
        "precipitation_probability": [80] * 24,
        "soil_moisture_0_to_7cm": [0.3] * 24,
    },
}


class AssessmentApiTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.payload = {
            "property": {
                "name": "Test house",
                "address": "Test Road, Kampala",
                "neighbourhood": "Bwaise",
                "property_type": "residential",
                "latitude": 0.3568,
                "longitude": 32.5592,
                "building_year": 2000,
                "number_of_floors": 1,
                "has_basement": True,
                "drainage_condition": "poor",
                "notes": "Assessment test fixture",
            }
        }

    @patch("assessments.services.get_forecast", return_value=MOCK_FORECAST)
    def test_create_assessment_saves_property_and_result(self, _weather):
        response = self.client.post("/api/assessments/", self.payload, format="json")

        self.assertEqual(response.status_code, 201)
        self.assertEqual(Property.objects.count(), 1)
        self.assertEqual(Assessment.objects.count(), 1)
        self.assertGreaterEqual(response.data["risk_score"], 0)
        self.assertLessEqual(response.data["risk_score"], 100)
        self.assertIn("Forecast weather exposure", [
            factor["name"] for factor in response.data["factor_breakdown"]
        ])
        self.assertTrue(response.data["recommendations"])
        self.assertTrue(response.data["limitations"])

    @patch("assessments.services.get_forecast", return_value=MOCK_FORECAST)
    def test_verified_nearby_flood_event_is_included(self, _weather):
        FloodEvent.objects.create(
            title="Verified test flood",
            description="Test evidence",
            event_date=date(2026, 11, 1),
            latitude=0.3570,
            longitude=32.5590,
            severity="severe",
            source_name="Test source",
            source_url="https://example.com/flood-report",
            verified=True,
        )

        response = self.client.post("/api/assessments/", self.payload, format="json")

        self.assertEqual(response.status_code, 201)
        self.assertEqual(len(response.data["flood_evidence"]), 1)
        self.assertEqual(response.data["flood_evidence"][0]["title"], "Verified test flood")

    @patch("assessments.services.get_forecast", return_value=MOCK_FORECAST)
    def test_unverified_flood_event_is_not_used_as_evidence(self, _weather):
        FloodEvent.objects.create(
            title="Unverified report",
            event_date=date(2026, 11, 1),
            latitude=0.3570,
            longitude=32.5590,
            severity="severe",
            source_name="Unverified source",
            verified=False,
        )
        response = self.client.post("/api/assessments/", self.payload, format="json")

        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.data["flood_evidence"], [])
        self.assertTrue(any("unavailable" in item.lower() for item in response.data["limitations"]))

    def test_invalid_coordinates_are_rejected(self):
        payload = {"property": {**self.payload["property"], "latitude": 200}}
        response = self.client.post("/api/assessments/", payload, format="json")
        self.assertEqual(response.status_code, 400)
        self.assertEqual(Property.objects.count(), 0)

    def test_zero_floors_are_rejected(self):
        payload = {"property": {**self.payload["property"], "number_of_floors": 0}}
        response = self.client.post("/api/assessments/", payload, format="json")
        self.assertEqual(response.status_code, 400)
        self.assertEqual(Property.objects.count(), 0)

    @patch("assessments.services.get_forecast", return_value=MOCK_FORECAST)
    def test_assessment_history_and_detail_are_available(self, _weather):
        created = self.client.post("/api/assessments/", self.payload, format="json")
        assessment_id = created.data["id"]

        history = self.client.get("/api/assessments/")
        detail = self.client.get(f"/api/assessments/{assessment_id}/")

        self.assertEqual(history.status_code, 200)
        self.assertEqual(len(history.data), 1)
        self.assertEqual(detail.status_code, 200)
        self.assertEqual(detail.data["id"], assessment_id)
