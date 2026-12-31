# CLIMORIS — Complete System Project Plan

**Project:** Climoris  
**Document version:** 1.0  
**Date:** 30 December 2026  
**Product scope:** Complete flood-risk intelligence and insurance support system  
**Initial deployment geography:** Kampala, Uganda  
**Primary users:** Insurers, underwriting teams, risk analysts and system administrators

---

## 1. Executive summary

Climoris is an AI-powered geospatial flood-risk intelligence and insurance support system. It is intended to help insurers understand where properties are exposed to flooding, how that exposure changes with weather, and what evidence supports each assessment.

The system combines geographical characteristics, elevation, waterways and wetlands, rainfall history, weather forecasts and documented flood incidents. It provides explainable property-level assessments, risk bands and calibrated probability estimates when the available evidence supports them. It also supports insurer workflows, reporting, data administration, property evidence collection and future event-based products.

Climoris is a complete system developed incrementally in controlled phases. Phased delivery is a project-management approach; it does not change the intended product into an MVP.

## 2. Problem statement

Kampala experiences recurring floods and heavy-rain events that damage homes, displace households and destroy property. Residential property owners and tenants may face substantial losses, while insurers have limited accessible, location-specific information for assessing flood exposure.

Without reliable location-level evidence, insurers may struggle to distinguish properties with different levels of exposure. This can discourage the provision of suitable home cover or lead to pricing that does not adequately reflect risk. Government and public agencies also face relief and recovery costs.

Climoris will provide a geospatial intelligence platform that makes flood exposure more visible, explainable and useful for insurance and risk-management decisions.

**Evidence to establish and maintain:**
- Insurance Regulatory Authority of Uganda (IRA) statistics on property/home insurance penetration, premiums and claims, where available.
- Evidence on the availability, wording and exclusions of residential flood cover in Uganda.
- Residential household flood-loss evidence, not only commercial/trader reports.
- Interviews with insurers, homeowners, local leaders and relevant public agencies.
- Verification of every cited event, date, location and reported impact.

## 3. Vision, aim and objectives

### Vision
Make property flood exposure understandable and actionable so that insurers can assess risk more fairly and more households can be considered for appropriate cover.

### Aim
Design, build, validate and deploy a complete web-based flood-risk intelligence and insurance support system, beginning with Kampala.

### Objectives
1. Maintain a geospatial representation of properties, terrain, waterways, wetlands and flood incidents.
2. Accept property locations through map selection, coordinates, address search and authorised data imports.
3. Retrieve and maintain historical, observed and forecast weather information.
4. Calculate explainable property vulnerability and changing weather-adjusted flood risk.
5. Provide risk bands and statistically defensible probability estimates when sufficient labelled data and calibration support them.
6. Explain the factors, data sources, uncertainty and model version behind every assessment.
7. Support insurer workflows, configurable premium guidance and underwriting review.
8. Provide dashboards, assessment history, reports and portfolio-level risk analysis.
9. Provide administrator tools for users, datasets, model versions, scoring rules and system configuration.
10. Support property evidence capture and storm-claim verification workflows.
11. Establish a foundation for early warnings and event-based/parametric insurance workflows.
12. Validate performance against documented flood events and stakeholder feedback.

## 4. Users and stakeholders

| User / stakeholder | System needs |
|---|---|
| Insurer administrator | Manage organisation users, roles, permissions and configuration |
| Underwriter | Review property assessments and use risk evidence in underwriting workflows |
| Risk analyst | Analyse locations, portfolios, flood exposure and trends |
| Claims officer | Review reported storm events and property evidence |
| Field assessor | Capture property observations, photos and inspection information |
| Property owner / authorised customer | Submit property details, view permitted risk information and provide evidence |
| Climoris system administrator | Manage platform health, data sources, models and audit records |
| Public agencies / partners | Use approved aggregated risk information where access is authorised |

Access must be role-based. Users should only access properties, portfolios and personal information they are authorised to view.

## 5. Complete system scope and modules

### 5.1 Identity, organisation and access management
- Secure authentication and account lifecycle.
- Role-based access control for administrators, underwriters, analysts, claims officers and field assessors.
- Organisation and team management.
- User activity and audit logs.
- Password reset and account security controls.

### 5.2 Geospatial property and location management
- Interactive Kampala map.
- Map pin, coordinate and address-based location selection.
- Property records and geospatial boundaries/points.
- Study-area and administrative boundary validation.
- Property characteristics needed for risk assessment, where supplied and justified.
- Spatial search, nearby flood incidents and map layers.

### 5.3 Environmental and geospatial data management
- Elevation and terrain datasets.
- Waterways, drainage channels and wetlands.
- Administrative boundaries and relevant land/environment layers.
- Flood incident locations and event footprints where available.
- Dataset source, licence, resolution, coordinate reference system, version and ingestion history.
- Data-quality checks, update history and missing-data indicators.

### 5.4 Weather intelligence
- Current weather context.
- Hourly and daily precipitation forecasts.
- Precipitation probability and accumulated rainfall.
- Historical rainfall and antecedent rainfall context.
- Soil moisture or other relevant variables where supported by suitable datasets.
- Forecast validity, retrieval timestamps, provider status and caching.
- Weather-provider abstraction so sources can be changed without rewriting the risk engine.
- Weather monitoring for selected locations and portfolios.

### 5.5 Flood-risk assessment engine
- Property Vulnerability Score based on relatively stable geographical and historical factors.
- Weather-Adjusted Flood Risk that reflects recent and forecast conditions.
- Low, Medium and High risk bands with documented thresholds.
- Factor-level explanations and evidence.
- Data completeness and confidence indicators.
- Model and scoring-rule versioning.
- Probability estimates only when calibrated and validated against appropriate observations.
- Reproducible assessment snapshots.

### 5.6 Insurance and underwriting support
- Configurable premium guidance and rating tables.
- Property and portfolio assessment review.
- Underwriting notes and decision records.
- Risk mitigation recommendations and supporting evidence.
- Configurable insurance product assumptions, coverage parameters and deductibles where appropriate.
- Clear separation between Climoris risk intelligence and the insurer's final underwriting authority.
- Fair-treatment safeguards so a high-risk score does not automatically mean refusal of cover.

### 5.7 Dashboards, reports and portfolio analytics
- Overview of assessed properties and risk distribution.
- Map-based portfolio exposure.
- Filters by area, risk band, date, organisation and assessment status.
- Assessment history and comparison.
- Downloadable property assessment reports.
- Portfolio summaries and trend reports.
- Data-quality and model-performance reporting.

### 5.8 Property evidence and claims support
- Property photo check-in and evidence submission.
- Timestamped evidence and authorised location metadata, with consent and privacy controls.
- Storm-event and claim case records.
- Claims officer review workflow.
- Comparison of reported damage evidence with event and weather context.
- Human review and decision audit trail.
- The system must not automatically approve or reject a claim solely from an AI score.

### 5.9 Early warning and event monitoring
- Monitor forecast and observed weather for selected locations.
- Configurable risk thresholds and alert rules.
- Notifications to authorised users when conditions meet defined criteria.
- Alert history, acknowledgement and delivery status.
- Clear uncertainty and source attribution.
- Alerts must not be presented as official emergency warnings unless formally authorised and integrated with the relevant authority.

### 5.10 Parametric/event-based insurance support foundation
- Define measurable event triggers with insurers and relevant technical experts.
- Maintain source observations, event windows and trigger calculations.
- Record trigger evidence and calculation versions.
- Provide auditable event reports for insurer review.
- No payout should be initiated without an agreed product contract, validated data source and authorised insurer workflow.

## 6. Risk concepts and model outputs

Keep two distinct risk concepts:

**Property Vulnerability Score:** A relatively stable measure of geographical exposure based on terrain, elevation, proximity to waterways/wetlands, drainage context and historical evidence.

**Weather-Adjusted Flood Risk:** A changing assessment that combines property vulnerability with recent and forecast rainfall and other available hydrometeorological information.

The interface should show:
- Vulnerability index (0–100) and risk band.
- Weather-adjusted indicator and forecast period.
- Main contributing factors and their values.
- Data completeness and confidence.
- Data source, retrieval time and model/scoring version.
- Probability of flooding only when statistically calibrated and validated for a defined location, event and time horizon.

A 78/100 index is not automatically a 78% probability. Forecast rainfall is not proof that a property will flood.

## 7. Functional requirements

| ID | Requirement | Expected system capability |
|---|---|---|
| FR-01 | User and organisation management | Secure accounts, roles, permissions and audit |
| FR-02 | Property location input | Map, coordinates and address search |
| FR-03 | Spatial validation | Validate and locate properties within configured study areas |
| FR-04 | Geospatial data | Retrieve terrain, elevation, waterways and wetlands features |
| FR-05 | Flood event data | Store sourced incidents, dates, locations, evidence and confidence |
| FR-06 | Weather integration | Retrieve and retain forecast and historical weather context |
| FR-07 | Risk assessment | Calculate vulnerability and weather-adjusted risk separately |
| FR-08 | Explainability | Return factors, evidence, uncertainty and model version |
| FR-09 | Probability | Return calibrated probability only where validation supports it |
| FR-10 | Premium support | Apply configurable, documented insurer rating guidance |
| FR-11 | Portfolio analysis | Assess and visualise groups of authorised properties |
| FR-12 | Reporting | Produce property and portfolio reports |
| FR-13 | Data administration | Manage sources, ingestion, versions and quality |
| FR-14 | Model administration | Track model versions, thresholds and evaluation results |
| FR-15 | Property evidence | Capture and manage authorised property photos and inspections |
| FR-16 | Claims support | Maintain event/claim evidence and human review workflow |
| FR-17 | Alerts | Monitor conditions and notify authorised users based on configured rules |
| FR-18 | Event trigger records | Support auditable parametric/event calculations |
| FR-19 | Assessment history | Retrieve and compare previous assessments |
| FR-20 | System audit | Record important user, data and decision-support actions |

## 8. Non-functional requirements

- **Security:** Secure authentication, authorisation, protected secrets, input validation, secure transport and appropriate file-upload controls.
- **Privacy:** Collect only necessary personal and property data; apply retention, consent and access controls.
- **Performance:** Common assessment requests should complete promptly under normal provider and infrastructure conditions; expensive geospatial processing should be cached or queued where appropriate.
- **Availability and resilience:** External provider failure must be handled gracefully. Cached or partial results must be labelled with their age and missing components.
- **Scalability:** Separate frontend, API, data ingestion, weather services and model execution so components can scale independently.
- **Explainability:** Each result must show understandable reasons and data limitations.
- **Reproducibility:** Preserve feature snapshots, source versions, scoring rules and model versions.
- **Maintainability:** Modular code, documented APIs, automated tests and controlled migrations.
- **Accessibility:** Clear language, usable layouts and map alternatives for users who cannot interact with maps.
- **Fairness:** Do not use poverty, income or informal-settlement status as risk factors or exclusion criteria. Risk information should support mitigation and fair access to cover.
- **Auditability:** Important assessments, configuration changes, claims evidence and user actions must be traceable.

## 9. Data strategy and candidate sources

| Data | Candidate source | Purpose | Limitation to manage |
|---|---|---|---|
| Elevation / DEM | Copernicus DEM or suitable open DEM | Terrain and elevation features | Resolution and vertical accuracy |
| Weather forecast | Open-Meteo | Forecast precipitation and probability | Grid resolution and forecast uncertainty |
| Historical weather | Open-Meteo archive or other open datasets | Rainfall history and antecedent conditions | Coverage and temporal resolution |
| Satellite rainfall | NASA GPM | Precipitation observation context | Satellite estimation uncertainty |
| Waterways / wetlands | OpenStreetMap and suitable official/open layers | Spatial proximity and drainage context | Completeness and licensing |
| Flood events | News, public records, field observations and partner data | Training and validation evidence | Reporting and geolocation bias |
| Study boundaries | Suitable administrative boundary datasets | Spatial validation and aggregation | Boundary definitions and version |
| Property attributes | Authorised insurer/customer submissions | Property-specific context | Accuracy, consent and privacy |

Every dataset must have a data catalogue entry documenting source, licence/terms, retrieval date, resolution, temporal coverage, coordinate reference system, processing history and limitations.

## 10. Weather integration architecture

Create a dedicated weather service with a provider-independent interface. Open-Meteo can be used for development and evaluation, subject to its current terms and attribution requirements.

The service should:
1. Accept coordinates and requested time horizon.
2. Check whether a sufficiently fresh cached response exists.
3. Request forecast or historical data when necessary.
4. Validate and normalise provider responses.
5. Store provider, coordinates, retrieval time, valid time and returned variables.
6. Return data-quality and provider-status information to the risk engine.
7. Continue to support geographical assessment if the weather provider is unavailable.

Potential variables include hourly/daily precipitation, precipitation probability, accumulated rainfall, antecedent rainfall and soil moisture where suitable data is available.

## 11. Risk modelling and validation strategy

### 11.1 Build a transparent baseline
Document feature definitions, transformations, weights and thresholds. Treat initial assumptions as hypotheses to be evaluated, not established flood science.

### 11.2 Build a traceable event catalogue
For each flood incident, retain source, date, location, location precision, event description, evidence and confidence. Avoid treating an entire neighbourhood as flooded because one incident was reported there.

### 11.3 Evaluate models
Compare baseline scoring with candidate statistical and machine-learning models when data volume and quality justify them. Use spatially aware validation to reduce leakage between nearby locations or reports from the same event.

Report recall, precision, false-positive and false-negative rates, class balance, calibration, uncertainty and performance by relevant geographic group where sample size permits.

### 11.4 Calibrate probability
Only provide a numerical probability when the target event, time horizon, labels, evaluation method and calibration are clearly defined and supported by sufficient evidence.

### 11.5 Monitor model performance
Maintain model versions, evaluation records, drift checks and a process for reviewing or withdrawing underperforming models.

## 12. Insurance pricing and fairness

Climoris provides risk intelligence and configurable decision support; the insurer remains responsible for its underwriting and pricing decisions.

Premium guidance must be based on documented assumptions and configurable insurer parameters. A demonstration rate table must be clearly labelled illustrative until supported by actuarial work and insurer approval.

A high-risk property should not automatically be excluded. The system should support risk mitigation, coverage options, deductibles and informed human review. Avoid using income, poverty or settlement status as proxies for flood risk.

## 13. Proposed technology architecture

| Layer | Proposed technology |
|---|---|
| Web application | React |
| Mapping | Leaflet + OpenStreetMap |
| API and business logic | Python + Django REST Framework |
| Database | PostgreSQL + PostGIS |
| Geospatial processing | GeoPandas, Rasterio and appropriate GIS tooling |
| Data ingestion | Python services and scheduled/background jobs |
| Weather integration | Provider-independent service; Open-Meteo initially |
| Risk modelling | Python, Scikit-learn and validated geospatial/statistical methods |
| Background tasks | Celery and Redis when asynchronous processing is required |
| File/evidence storage | Controlled object/file storage with access restrictions |
| Testing | Django tests, frontend tests and data/model validation tests |

### Logical architecture
- React web client communicates with the Django REST API.
- Django modules manage identity, properties, assessments, insurance workflows, claims support, reports and administration.
- Geospatial services query PostGIS and process raster/vector datasets.
- Weather integration retrieves and caches external forecast and historical data.
- Data ingestion jobs update environmental layers and flood-event records.
- Risk engine produces versioned, explainable assessments.
- Background workers handle scheduled ingestion, large analyses, alerts and report generation.
- Audit and monitoring components track system activity and service health.

## 14. Proposed database domains

The detailed ERD will evolve as requirements are refined. Initial domains include:

**Identity and organisation:** User, Role, Permission, Organisation, Team, Membership, AuditLog.

**Property and geography:** Property, PropertyLocation, PropertyAttribute, AdministrativeArea, SpatialDataset, DatasetVersion, EnvironmentalFeatureSnapshot.

**Flood and weather evidence:** FloodEvent, FloodIncident, FloodEvidence, WeatherProvider, WeatherSnapshot, WeatherObservation, ForecastRun.

**Risk assessment:** RiskModel, ModelVersion, ScoringRule, FloodAssessment, AssessmentFactor, AssessmentEvidence, ModelEvaluation.

**Insurance workflows:** InsuranceProduct, RatingConfiguration, PremiumBand, UnderwritingReview, UnderwritingDecisionRecord, Portfolio.

**Claims and field evidence:** ClaimCase, PropertyInspection, PropertyPhoto, DamageObservation, ClaimReview.

**Alerts and event triggers:** AlertRule, Alert, Notification, EventTrigger, TriggerEvaluation, DeliveryRecord.

Use PostGIS geometry/geography types for spatial entities. Use foreign keys, constraints, indexes and suitable temporal fields. Preserve assessment snapshots and version references for auditability.

## 15. Reporting and dashboard requirements

The insurer workspace should provide:
- Property risk assessment and explanation.
- Portfolio map and risk distribution.
- Area-level exposure summaries.
- Weather outlook for selected properties and portfolios.
- Assessment history and comparisons.
- Underwriting review status.
- Claims/event evidence status.
- Downloadable property and portfolio reports.
- Data freshness and model-performance indicators.

The administrator workspace should provide:
- User and organisation management.
- Dataset/source catalogue and ingestion status.
- Model and scoring configuration history.
- Alert configuration and delivery monitoring.
- Audit logs and service health.

## 16. Validation geography and success measures

Initial validation should include traceable events in Bwaise, Kalerwe, Kireka and Nakivubo, while using precise incident locations and confidence labels. Do not automatically classify every property in these neighbourhoods as high risk.

Success measures:
- Property locations can be assessed and explained.
- Geospatial and weather data are traceable and show their limitations.
- The model outperforms a documented simple baseline on an appropriate held-out evaluation.
- The system detects a useful proportion of known flood incidents while reporting false positives.
- Probability estimates are calibrated before being displayed as probabilities.
- Insurer feedback informs the underwriting workflow.
- Claims and evidence workflows are auditable.
- Users can understand that Climoris supports fairer risk assessment rather than automatically excluding high-exposure households.

## 17. Development and delivery phases

The complete system will be delivered in phases. These phases organise implementation and testing; they do not reduce the intended scope.

| Phase | Major deliverables |
|---|---|
| 1. Requirements and design | Complete requirements, use cases, architecture, data dictionary, ERD and security design |
| 2. Platform foundation | Repository structure, Django, React, PostgreSQL/PostGIS, environments, CI and testing |
| 3. Identity and administration | Authentication, roles, organisations, permissions and audit |
| 4. Geospatial foundation | Map, property/location management, boundaries and spatial queries |
| 5. Data management | Dataset catalogue, ingestion, validation, versioning and feature extraction |
| 6. Weather intelligence | Forecast/historical provider integration, caching and weather monitoring |
| 7. Risk engine | Vulnerability scoring, weather-adjusted risk, explainability and model versioning |
| 8. Insurance workspace | Underwriting support, rating configuration, portfolios and reports |
| 9. Claims and field evidence | Property inspections, photos, damage observations and human review |
| 10. Alerts and event monitoring | Rules, notifications, event records and alert audit |
| 11. Advanced model and event products | Model calibration/monitoring and parametric trigger evaluation support |
| 12. System validation and deployment | Security, performance, usability, geospatial/model validation, documentation and deployment |

## 18. Risks and mitigations

| Risk | Mitigation |
|---|---|
| Limited reliable flood labels | Maintain traceable event catalogue; disclose sample limitations; seek partner data |
| Inaccurate incident geocoding | Record location precision and confidence |
| Coarse rainfall/elevation resolution | Display source resolution and avoid false street-level certainty |
| Missing or outdated environmental layers | Version datasets and show freshness warnings |
| Weather provider failure | Cache responses, retry safely and allow partial assessment |
| Model overfitting or spatial leakage | Spatially aware validation and baseline comparison |
| Unfair exclusion of vulnerable households | Human review, mitigation options and fairness safeguards |
| False precision in premium guidance | Document assumptions and require insurer/actuarial approval |
| Sensitive property and photo data | Consent, least-privilege access, retention and audit controls |
| Alert fatigue or false alarms | Configurable thresholds, clear uncertainty and alert review |
| Unauthorised claims decisions | Human review and traceable decision records |

## 19. Definition of complete-system readiness

Climoris is considered complete when the agreed system requirements across identity, geospatial property management, environmental and weather data, explainable risk assessment, insurer workflows, administration, reporting, property evidence/claims support and event monitoring have been implemented, tested, documented and validated to their agreed acceptance criteria.

Advanced probability and parametric capabilities must only be enabled when their data, calibration, product rules and governance requirements are satisfied.

---

**Guiding principle:** Climoris is a complete system built in deliberate phases. Every phase should contribute to the intended architecture, and every risk assessment must remain explainable, evidence-based and honest about uncertainty.
