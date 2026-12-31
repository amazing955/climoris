# Climoris API Documentation

> **Living document:** Update this file in the same change/commit whenever an API endpoint is added, changed, or removed. Do not document planned endpoints as implemented endpoints.

- **Last updated:** 2026-12-31
- **API version:** 1.0.0 (initial development)
- **Base URL (local):** `http://127.0.0.1:8000`
- **API prefix:** `/api/`
- **Interactive documentation:** `/api/docs/`
- **OpenAPI schema:** `/api/schema/`
- **Authentication:** Not implemented. Current endpoints are publicly accessible during this development phase.
- **Database:** SQLite (development)

---

## 1. General conventions

### Request and response format
- Send JSON request bodies with `Content-Type: application/json`.
- Successful JSON responses use the endpoint's documented HTTP status code.
- Coordinates are decimal degrees using WGS84 latitude/longitude.
- Latitude must be between -90 and 90; longitude must be between -180 and 180.
- Timestamps are returned as ISO 8601 date-time strings.

### Common errors
Validation and API errors are returned as JSON. Depending on the error, the response may resemble:

```json
{
  "field_name": ["A description of the validation error."]
}
```

Common status codes:
- `400 Bad Request` — missing or invalid input.
- `404 Not Found` — requested resource does not exist.
- `405 Method Not Allowed` — HTTP method is not supported.
- `429 Too Many Requests` — anonymous request throttle exceeded.
- `502 Bad Gateway` — upstream weather provider is unavailable.

### Public access and development warning
Authentication is intentionally not configured yet. Public access is for the current development stage; it is not a production security recommendation. Before deployment, review authentication, permissions, CORS, throttling, input validation, and data privacy. Do not put sensitive personal or property-owner information into this unauthenticated development API.

---

## 2. Implemented endpoints

### 2.1 API health check

Checks whether the Climoris API is responding.

| Item | Value |
|---|---|
| Method | `GET` |
| Path | `/api/health/` |
| Authentication | Not required |
| Request body | None |

**Example request**

```http
GET /api/health/ HTTP/1.1
Host: 127.0.0.1:8000
```

**Example response — 200 OK**

```json
{
  "status": "ok",
  "service": "Climoris API",
  "version": "1.0.0"
}
```

---

### 2.2 List properties

Returns property records stored in the database. Results are ordered newest first.

| Item | Value |
|---|---|
| Method | `GET` |
| Path | `/api/properties/` |
| Authentication | Not required |
| Query parameters | None currently |

**Example request**

```http
GET /api/properties/ HTTP/1.1
Host: 127.0.0.1:8000
```

**Example response — 200 OK**

The response is a JSON array. An empty database returns an empty array.

```json
[
  {
    "id": 1,
    "name": "Example residential property",
    "address": "Example Road, Kampala",
    "neighbourhood": "Bwaise",
    "property_type": "residential",
    "latitude": 0.3476,
    "longitude": 32.5825,
    "building_year": 2018,
    "number_of_floors": 2,
    "notes": "",
    "created_at": "2026-12-31T10:00:00Z",
    "updated_at": "2026-12-31T10:00:00Z"
  }
]
```

The values above are illustrative, not a record guaranteed to exist in the database.

### 2.3 Create a property

Creates a property record.

| Item | Value |
|---|---|
| Method | `POST` |
| Path | `/api/properties/` |
| Authentication | Not required |
| Content-Type | `application/json` |

**Request body**

| Field | Type | Required | Notes |
|---|---|---:|---|
| `name` | string | Yes | Maximum 160 characters |
| `address` | string | Yes | Maximum 255 characters |
| `neighbourhood` | string | No | Maximum 120 characters |
| `property_type` | string | No | `residential`, `commercial`, `mixed_use`, `industrial`, or `other`; defaults to `residential` |
| `latitude` | number | Yes | -90 to 90 |
| `longitude` | number | Yes | -180 to 180 |
| `building_year` | integer or null | No | Optional |
| `number_of_floors` | integer | No | Defaults to 1 |
| `has_basement` | boolean | No | Defaults to false |
| `drainage_condition` | string | No | `good`, `fair`, `poor`, or `unknown`; defaults to `unknown` |
| `notes` | string | No | Defaults to an empty string |

**Example request**

```http
POST /api/properties/ HTTP/1.1
Host: 127.0.0.1:8000
Content-Type: application/json

{
  "name": "Example residential property",
  "address": "Example Road, Kampala",
  "neighbourhood": "Bwaise",
  "property_type": "residential",
  "latitude": 0.3476,
  "longitude": 32.5825,
  "building_year": 2018,
  "number_of_floors": 2,
  "notes": "Illustrative API example"
}
```

**Success:** `201 Created`. The response contains the created property, including its generated `id`, `created_at`, and `updated_at` fields.

### 2.4 Retrieve one property

| Item | Value |
|---|---|
| Method | `GET` |
| Path | `/api/properties/{id}/` |
| Authentication | Not required |
| Path parameter | `id` — property database ID |

**Example**

```http
GET /api/properties/1/ HTTP/1.1
Host: 127.0.0.1:8000
```

**Success:** `200 OK`, returning one property object in the same field format as the property list.

### 2.5 Replace a property

Replaces the editable fields of an existing property.

| Item | Value |
|---|---|
| Method | `PUT` |
| Path | `/api/properties/{id}/` |
| Authentication | Not required |
| Content-Type | `application/json` |

Send the property fields required by the create endpoint. Read-only fields (`id`, `created_at`, `updated_at`) are generated by the server.

**Success:** `200 OK`, returning the updated property.

### 2.6 Partially update a property

Updates only the fields supplied in the request body.

| Item | Value |
|---|---|
| Method | `PATCH` |
| Path | `/api/properties/{id}/` |
| Authentication | Not required |
| Content-Type | `application/json` |

**Example request**

```http
PATCH /api/properties/1/ HTTP/1.1
Host: 127.0.0.1:8000
Content-Type: application/json

{
  "number_of_floors": 3,
  "notes": "Updated building information"
}
```

**Success:** `200 OK`, returning the updated property.

### 2.7 Delete a property

Permanently deletes a property record.

| Item | Value |
|---|---|
| Method | `DELETE` |
| Path | `/api/properties/{id}/` |
| Authentication | Not required |

**Example**

```http
DELETE /api/properties/1/ HTTP/1.1
Host: 127.0.0.1:8000
```

**Success:** `204 No Content`. The response has no JSON body.

---

### 2.8 Get a weather forecast

Fetches current conditions and a three-day hourly forecast from Open-Meteo for the supplied coordinates.

| Item | Value |
|---|---|
| Method | `GET` |
| Path | `/api/weather/forecast/` |
| Authentication | Not required |
| Provider | Open-Meteo Forecast API |
| Forecast timezone | `Africa/Kampala` |

**Required query parameters**

| Parameter | Type | Description |
|---|---|---|
| `latitude` | number | Latitude in decimal degrees (-90 to 90) |
| `longitude` | number | Longitude in decimal degrees (-180 to 180) |

**Example request**

```http
GET /api/weather/forecast/?latitude=0.3476&longitude=32.5825 HTTP/1.1
Host: 127.0.0.1:8000
```

**Response — 200 OK**

The endpoint returns the Open-Meteo JSON response, including:
- `latitude`, `longitude`, and `timezone` — provider forecast-grid metadata.
- `current` — current temperature, relative humidity, precipitation, weather code, and observation time.
- `hourly` — time series for precipitation, precipitation probability, and soil moisture at 0–7 cm where supplied by the provider.
- `hourly_units` and other provider metadata — units and forecast information.

The exact response values and available fields are determined by Open-Meteo. Consult the [Open-Meteo Forecast API documentation](https://open-meteo.com/en/docs) for field definitions.

**Important data limitation:** Open-Meteo returns modelled forecast-grid data, not a rainfall sensor reading at the exact property or street coordinate. The response may include grid coordinates that differ from the requested coordinates. Climoris must not present this as street-level measured weather.

**Errors**
- `400 Bad Request` — either coordinate is missing, non-numeric, or outside the valid geographic range.
- `502 Bad Gateway` — Open-Meteo cannot be reached or returns an unsuccessful response.

**Example missing-parameter response**

```json
{
  "coordinates": "Both latitude and longitude query parameters are required."
}
```

---

## 2.9 Create and list property risk assessments

This is the insurer-facing assessment workflow. A POST request submits property information, retrieves an Open-Meteo forecast, checks verified flood-event records within 5 km, calculates a preliminary rule-based screening index, creates the property record and saves the assessment.

| Item | Value |
|---|---|
| Method | `POST` to create; `GET` to list recent assessments |
| Path | `/api/assessments/` |
| Authentication | Not required in the current development phase |
| Content-Type | `application/json` for POST |
| List limit | Most recent 50 assessments |

**Request body**

The request contains a `property` object with the same writable fields as property creation:

| Field | Type | Required | Notes |
|---|---|---:|---|
| `name` | string | Yes | Property/building name |
| `address` | string | Yes | Street/address description |
| `neighbourhood` | string | No | Area or neighbourhood |
| `property_type` | string | No | `residential`, `commercial`, `mixed_use`, `industrial`, or `other` |
| `latitude` | number | Yes | Decimal latitude |
| `longitude` | number | Yes | Decimal longitude |
| `building_year` | integer or null | No | Approximate construction year |
| `number_of_floors` | integer | No | Defaults to 1 |
| `has_basement` | boolean | No | Defaults to false |
| `drainage_condition` | string | No | `good`, `fair`, `poor`, or `unknown` |
| `notes` | string | No | Optional assessor notes |

**Example request**

```http
POST /api/assessments/ HTTP/1.1
Host: 127.0.0.1:8000
Content-Type: application/json

{
  "property": {
    "name": "Example residential property",
    "address": "Example Road, Kampala",
    "neighbourhood": "Bwaise",
    "property_type": "residential",
    "latitude": 0.3568,
    "longitude": 32.5592,
    "building_year": 2000,
    "number_of_floors": 1,
    "has_basement": true,
    "drainage_condition": "poor",
    "notes": "Information supplied by the assessing insurer"
  }
}
```

**Success:** `201 Created`. The response includes the saved property, `risk_score` (0–100), `risk_level`, weather snapshot, nearby verified flood evidence, factor breakdown, recommendations, data completeness, methodology version, limitations, and assessment timestamp.

**Response shape (illustrative)**

```json
{
  "id": 12,
  "property": {
    "id": 8,
    "name": "Example residential property",
    "address": "Example Road, Kampala",
    "neighbourhood": "Bwaise",
    "property_type": "residential",
    "latitude": 0.3568,
    "longitude": 32.5592,
    "building_year": 2000,
    "number_of_floors": 1,
    "has_basement": true,
    "drainage_condition": "poor",
    "notes": "",
    "created_at": "2026-12-31T10:00:00Z",
    "updated_at": "2026-12-31T10:00:00Z"
  },
  "risk_score": 72,
  "risk_level": "high",
  "weather_snapshot": {},
  "flood_evidence": [],
  "factor_breakdown": [
    {
      "name": "Forecast weather exposure",
      "score": 75,
      "weight": 40,
      "impact": "high",
      "value": "Example forecast rainfall information"
    }
  ],
  "recommendations": ["Arrange a site inspection."],
  "data_completeness": 75,
  "methodology_version": "rule-based-0.1",
  "limitations": ["Preliminary screening indicator, not a calibrated flood probability."],
  "assessed_at": "2026-12-31T10:00:00Z"
}
```

The response values above are illustrative only. Weather and factor fields depend on provider data and verified flood records actually available in the database.

**List saved assessments**

```http
GET /api/assessments/ HTTP/1.1
Host: 127.0.0.1:8000
```

Returns an array of the 50 most recent assessment records, newest first. Each item uses the response structure described above.

**Errors**
- `400 Bad Request` — missing or invalid property fields or coordinates.
- `502 Bad Gateway` — the weather provider is unavailable.

**Scoring and evidence limitations**
- The score is a rule-based screening index, not a probability or a binding insurance decision.
- Weather uses the first 24 forecast-hour precipitation values from Open-Meteo.
- Verified flood events within 5 km are considered. Only records explicitly marked verified are included.
- If no verified flood events are stored, the historical factor is omitted and the remaining factor weights are renormalised. This means evidence is unavailable, not that the area has no flood history.
- Terrain elevation, drainage network, hydrological modelling and independent building inspections are not yet included.

### 2.10 Retrieve one saved assessment

| Item | Value |
|---|---|
| Method | `GET` |
| Path | `/api/assessments/{assessment_id}/` |
| Authentication | Not required |
| Path parameter | `assessment_id` — assessment database ID |

Returns one saved assessment using the same response structure as the create endpoint. Returns `404 Not Found` when the ID does not exist.

### Historical flood-event evidence management

Flood-event records are currently maintained through Django admin rather than a public API endpoint. An administrator records each documented event with:
- Event title and date.
- Latitude and longitude of the reported location.
- Severity classification.
- Source organisation/name and source URL where available.
- A verification flag.

Only records marked **verified** are included in an assessment's nearby flood evidence. Add records only when a traceable source supports the event. The assessment service searches a 5 km radius and returns the closest ten verified events with their distance and provenance. Do not treat an empty result as evidence that the area has never flooded.

## 3. API documentation and schema endpoints

These endpoints are provided by drf-spectacular.

| Method | Path | Purpose |
|---|---|---|
| `GET` | `/api/schema/` | OpenAPI schema document |
| `GET` | `/api/docs/` | Swagger UI for exploring the API |

Open `http://127.0.0.1:8000/api/docs/` in a browser while the Django development server is running.

---

## 4. Endpoint change log

Record every endpoint addition, modification, or removal here. Keep the detailed endpoint section above in sync with the implementation.

| Date | Change | Endpoint(s) | Notes |
|---|---|---|---|
| 2026-12-31 | Initial documentation | Health, properties CRUD, weather forecast, schema, Swagger UI | Documented the endpoints implemented in the initial backend. |
| 2026-12-31 | Added property risk assessment workflow | `POST/GET /api/assessments/`, `GET /api/assessments/{assessment_id}/` | Added persistent assessments, Open-Meteo weather exposure and verified nearby flood-event evidence. |

### Required workflow for every new endpoint

When creating an endpoint:

1. Implement the URL route, view, serializer, and service/model logic as required.
2. Add or update its API schema metadata so the OpenAPI documentation describes parameters, request bodies, responses, and errors.
3. Add a detailed entry in this file under **Implemented endpoints**. Include method, path, purpose, authentication, parameters, request example, response example, status codes, and important limitations.
4. Add a row to the **Endpoint change log** with the date and endpoint.
5. Add or update automated tests for successful and invalid requests.
6. Verify the endpoint and schema locally before considering the work complete.
7. Include this file in the same Git commit as the endpoint implementation.

**Project rule:** An endpoint is not considered fully documented until both this file and the generated OpenAPI schema are updated.

---

## 5. Planned endpoint areas (not implemented)

The following are future API areas, not currently available endpoints. Do not call them from the frontend until implemented and documented.

- Flood event records are currently entered and verified through Django admin; a public flood-event API is not yet implemented.
- Dashboard statistics based on database records.
- Geospatial and environmental data catalogue/processing.
- Insurance underwriting support and configurable rating.
- Claims and inspection workflows.
- Alerts, notifications, and reports.
