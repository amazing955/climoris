# CLIMORIS

AI-powered geospatial flood-risk intelligence and insurance support system for Kampala, Uganda.

Climoris is being developed as a **complete system**, not an MVP. Development will proceed in planned phases, but the architecture, documentation, database design and implementation decisions must support the full intended system.

## Project structure

- `backend/` — Python backend using Django REST Framework.
- `frontend/` — React web application.
- `plan/` — complete system requirements, architecture, workflows and database design.
- `plan/diagrams/` — editable Mermaid diagrams.

## System purpose

Climoris combines property-level geographical exposure, historical flood evidence and live/forecast weather context to help insurers and other authorised users understand flood risk, explain assessments, support fairer property-cover decisions and monitor changing conditions.

The intended system includes location assessment, weather intelligence, insurer and administrator workspaces, data management, explainable risk scoring, premium decision support, reporting, property evidence/claims support and an extensible foundation for alerts and parametric products.

A score must not be described as a flood probability unless it has been statistically calibrated and validated against reliable event data. Climoris supports decisions; it does not guarantee that a property will or will not flood.

## Technology direction

- Backend: Python + Django REST Framework
- Frontend: React
- Database: PostgreSQL + PostGIS
- Mapping: Leaflet + OpenStreetMap
- Weather: Open-Meteo for development and evaluation, subject to its terms
- Geospatial processing: Python geospatial libraries
- Modelling: transparent baseline methods followed by validated machine-learning models when suitable data exists

Read [the complete system plan](plan/CLIMORIS_PROJECT_PLAN.md) and review the diagrams in `plan/diagrams/`.

## Development principle

Build the complete system in controlled, testable phases. Do not reduce the product vision to an MVP or make architecture decisions that unnecessarily prevent later system capabilities.
