import { useEffect, useState } from "react";
import {
  Activity, Building2, CalendarDays, CheckCircle2, ChevronRight, CloudRain,
  Droplets, FileText, Home, Layers3, LocateFixed, MapPin, Menu, Search,
  ShieldCheck, Waves, X
} from "lucide-react";
import { CircleMarker, MapContainer, TileLayer, useMap, useMapEvents } from "react-leaflet";
import "leaflet/dist/leaflet.css";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://127.0.0.1:8000/api";
const KAMPALA_CENTER = [0.3476, 32.5825];

function MapClickHandler({ onSelect }) {
  useMapEvents({
    click(event) {
      onSelect(event.latlng.lat, event.latlng.lng);
    }
  });
  return null;
}

function MapFocus({ latitude, longitude }) {
  const map = useMap();
  useEffect(() => {
    if (Number.isFinite(latitude) && Number.isFinite(longitude)) {
      map.flyTo([latitude, longitude], 15, { duration: 0.8 });
    }
  }, [map, latitude, longitude]);
  return null;
}

function riskLabel(level) {
  return ({
    low: "Low",
    moderate: "Moderate",
    high: "High",
    very_high: "Very high"
  })[level] || "Not assessed";
}

function riskTone(level) {
  return level === "very_high" ? "high" : level || "low";
}

function StatCard({ title, value, detail, icon: Icon, tone = "green" }) {
  return (
    <article className="stat-card">
      <div className="stat-top"><span className={`stat-icon ${tone}`}><Icon size={18} /></span></div>
      <p className="stat-title">{title}</p>
      <div className="stat-value-row"><strong>{value}</strong></div>
      <p className="stat-detail">{detail}</p>
    </article>
  );
}

export default function App() {
  const [form, setForm] = useState({
    name: "",
    address: "",
    neighbourhood: "",
    property_type: "residential",
    latitude: "0.3568",
    longitude: "32.5592",
    building_year: "",
    number_of_floors: "1",
    has_basement: false,
    drainage_condition: "unknown",
    notes: ""
  });
  const [selectedLocation, setSelectedLocation] = useState({ lat: 0.3568, lon: 32.5592 });
  const [searchText, setSearchText] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [history, setHistory] = useState([]);
  const [assessment, setAssessment] = useState(null);
  const [loading, setLoading] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [searching, setSearching] = useState(false);
  const [notice, setNotice] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  async function loadHistory() {
    try {
      const response = await fetch(`${API_BASE}/assessments/`);
      if (!response.ok) throw new Error("Could not load saved assessments.");
      setHistory(await response.json());
    } catch (error) {
      setNotice(`${error.message} Check that the Climoris backend is running.`);
    } finally {
      setLoadingHistory(false);
    }
  }

  useEffect(() => {
    loadHistory();
  }, []);

  function updateField(event) {
    const { name, value, type, checked } = event.target;
    setForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value
    }));
  }

  function selectCoordinates(latitude, longitude, label = "Selected map location") {
    setSelectedLocation({ lat: latitude, lon: longitude });
    setForm((previous) => ({
      ...previous,
      latitude: latitude.toFixed(6),
      longitude: longitude.toFixed(6),
      address: previous.address || label
    }));
  }

  // Search place names with the OpenStreetMap Nominatim Search API.
  // API reference: https://nominatim.org/release-docs/latest/api/Search/
  // Public-service usage policy (including rate limits and attribution):
  // https://operations.osmfoundation.org/policies/nominatim/
  // For production traffic, proxy/cache this through the backend and comply
  // with the policy rather than sending unrestricted browser requests.
  async function searchLocation(event) {
    event.preventDefault();
    const text = searchText.trim();
    if (!text) return;

    const match = text.match(/^(-?\d+(?:\.\d+)?)[,\s]+(-?\d+(?:\.\d+)?)$/);
    if (match) {
      const lat = Number(match[1]);
      const lon = Number(match[2]);
      if (lat >= -90 && lat <= 90 && lon >= -180 && lon <= 180) {
        selectCoordinates(lat, lon, "Coordinates selected on map");
        setSearchResults([]);
        return;
      }
    }

    setSearching(true);
    setNotice("");
    try {
      const params = new URLSearchParams({
        q: text,
        format: "jsonv2",
        limit: "5",
        countrycodes: "ug",
        viewbox: "32.48,0.48,32.72,0.22"
      });
      const response = await fetch(`https://nominatim.openstreetmap.org/search?${params}`);
      if (!response.ok) throw new Error("Location search is temporarily unavailable.");
      const results = await response.json();
      setSearchResults(results.map((item) => ({
        name: item.display_name.split(",").slice(0, 3).join(","),
        fullName: item.display_name,
        lat: Number(item.lat),
        lon: Number(item.lon)
      })));
      if (!results.length) setNotice("No matching place found. Try a Kampala neighbourhood or coordinates.");
    } catch (error) {
      setNotice(error.message);
    } finally {
      setSearching(false);
    }
  }

  function chooseSearchResult(place) {
    selectCoordinates(place.lat, place.lon, place.name);
    setForm((previous) => ({
      ...previous,
      address: previous.address || place.fullName || place.name,
      neighbourhood: previous.neighbourhood || place.name
    }));
    setSearchText(place.name);
    setSearchResults([]);
  }

  // Uses the browser Geolocation API. Browsers require user permission and
  // generally require a secure context (HTTPS) outside localhost.
  // Reference: https://developer.mozilla.org/en-US/docs/Web/API/Geolocation_API
  function locateMe() {
    if (!navigator.geolocation) {
      setNotice("This browser does not support location services.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => selectCoordinates(coords.latitude, coords.longitude, "Current device location"),
      () => setNotice("Location permission was denied or your position could not be found."),
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

  async function submitAssessment(event) {
    event.preventDefault();
    setLoading(true);
    setNotice("");
    setAssessment(null);

    const payload = {
      property: {
        ...form,
        latitude: Number(form.latitude),
        longitude: Number(form.longitude),
        building_year: form.building_year ? Number(form.building_year) : null,
        number_of_floors: Number(form.number_of_floors)
      }
    };

    try {
      const response = await fetch(`${API_BASE}/assessments/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const result = await response.json();
      if (!response.ok) {
        const message = result.detail || Object.entries(result)
          .map(([field, errors]) => `${field}: ${Array.isArray(errors) ? errors.join(", ") : errors}`)
          .join(" · ");
        throw new Error(message || "Assessment could not be completed.");
      }
      setAssessment(result);
      setNotice("Assessment completed and saved to Climoris.");
      await loadHistory();
    } catch (error) {
      setNotice(error.message || "Could not connect to the assessment service.");
    } finally {
      setLoading(false);
    }
  }

  async function openAssessment(id) {
    try {
      const response = await fetch(`${API_BASE}/assessments/${id}/`);
      if (!response.ok) throw new Error("Could not retrieve this assessment.");
      const result = await response.json();
      setAssessment(result);
      setForm((previous) => ({
        ...previous,
        ...result.property,
        latitude: String(result.property.latitude),
        longitude: String(result.property.longitude),
        building_year: result.property.building_year || "",
        number_of_floors: String(result.property.number_of_floors)
      }));
      setSelectedLocation({ lat: result.property.latitude, lon: result.property.longitude });
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (error) {
      setNotice(error.message);
    }
  }

  const highRiskCount = history.filter((item) => ["high", "very_high"].includes(item.risk_level)).length;
  const latestWeather = history[0]?.weather_snapshot?.current;
  const weatherValue = latestWeather?.precipitation != null
    ? `${latestWeather.precipitation} mm`
    : "—";

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileMenuOpen ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-mark"><Waves size={22} /></div>
          <div><strong>climoris<span>.</span></strong><small>FLOOD INTELLIGENCE</small></div>
          <button className="mobile-close" onClick={() => setMobileMenuOpen(false)} aria-label="Close menu"><X size={20} /></button>
        </div>
        <div className="workspace-label">INSURER WORKSPACE</div>
        <nav className="main-nav">
          <button className="nav-item active"><Home size={18} /><span>Assessment workspace</span></button>
          <button className="nav-item" onClick={() => document.getElementById("assessment-history")?.scrollIntoView({ behavior: "smooth" })}><FileText size={18} /><span>Assessment history</span></button>
        </nav>
        <div className="sidebar-bottom">
          <div className="data-status"><span className="status-dot" /><div><strong>Development environment</strong><small>Public API · no sign-in yet</small></div></div>
          <div className="profile-row"><div className="avatar">C</div><div className="profile-copy"><strong>Climoris workspace</strong><small>Insurer assessment</small></div></div>
        </div>
      </aside>

      {mobileMenuOpen && <button className="mobile-backdrop" onClick={() => setMobileMenuOpen(false)} aria-label="Close navigation" />}
      <main className="main-content">
        <header className="topbar">
          <div className="topbar-left">
            <button className="mobile-menu" onClick={() => setMobileMenuOpen(true)} aria-label="Open menu"><Menu size={21} /></button>
            <div className="breadcrumb">Workspace <ChevronRight size={14} /> <strong>Property assessment</strong></div>
          </div>
          <div className="topbar-actions"><span className="date-label"><CalendarDays size={15} /> {new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short", year: "numeric" }).format(new Date())}</span></div>
        </header>

        <div className="page-content">
          <section className="welcome-row">
            <div>
              <div className="eyebrow"><span className="eyebrow-line" /> FLOOD RISK INTELLIGENCE</div>
              <h1>Property risk assessment<span>.</span></h1>
              <p className="page-subtitle">Capture property details, assess weather and flood exposure, and review the evidence.</p>
            </div>
          </section>

          {notice && <div className="notice" role="status"><span>{notice}</span><button onClick={() => setNotice("")} aria-label="Dismiss message"><X size={16} /></button></div>}

          <section className="stats-grid" aria-label="Assessment summary">
            <StatCard title="Saved assessments" value={loadingHistory ? "…" : history.length} detail="Records in Climoris database" icon={FileText} />
            <StatCard title="High / very high" value={highRiskCount} detail="Saved assessments requiring review" icon={Activity} tone="orange" />
            <StatCard title="Latest current rainfall" value={weatherValue} detail="Open-Meteo forecast grid" icon={CloudRain} tone="purple" />
            <StatCard title="Latest data completeness" value={history[0] ? `${history[0].data_completeness}%` : "—"} detail="Input and evidence coverage" icon={Layers3} tone="blue" />
          </section>

          <section className="section-heading">
            <div><h2>New property assessment</h2><p>Enter the property details and choose its location on the map.</p></div>
            <span className="live-tag"><span /> WEATHER + FLOOD EVIDENCE</span>
          </section>

          <section className="assessment-layout">
            <article className="map-card">
              <div className="map-toolbar">
                <form className="search-form" onSubmit={searchLocation}>
                  <Search size={18} />
                  <input value={searchText} onChange={(event) => setSearchText(event.target.value)} placeholder="Search Kampala area or enter coordinates..." aria-label="Search map location" />
                  <button className="search-submit" type="submit" disabled={searching}>{searching ? "Searching…" : "Search"}</button>
                </form>
                <button className="locate-button" type="button" onClick={locateMe}><LocateFixed size={16} /> Locate me</button>
              </div>

              {searchResults.length > 0 && <div className="search-results">
                <div className="results-heading">SEARCH RESULTS <button onClick={() => setSearchResults([])}><X size={14} /></button></div>
                {searchResults.map((place, index) => <button className="search-result" key={`${place.lat}-${place.lon}-${index}`} onClick={() => chooseSearchResult(place)}>
                  <MapPin size={16} /><span><strong>{place.name}</strong><small>{place.fullName}</small></span><ChevronRight size={16} />
                </button>)}
              </div>}

              <div className="map-wrapper">
                {/* React Leaflet connects Leaflet maps to React components.
                    Documentation: https://react-leaflet.js.org/docs/start-introduction/ */}
                <MapContainer center={KAMPALA_CENTER} zoom={13} scrollWheelZoom className="leaflet-map">
                  {/* OpenStreetMap standard raster tiles. Keep visible attribution
                      and follow the tile service usage policy; production apps with
                      significant traffic should use a suitable tile provider.
                      Policy: https://operations.osmfoundation.org/policies/tiles/
                      Copyright: https://www.openstreetmap.org/copyright */}
                  <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                  <MapClickHandler onSelect={selectCoordinates} />
                  <MapFocus latitude={selectedLocation.lat} longitude={selectedLocation.lon} />
                  <CircleMarker center={[selectedLocation.lat, selectedLocation.lon]} radius={10} pathOptions={{ color: "#fff", weight: 3, fillColor: "#168b72", fillOpacity: 1 }} />
                </MapContainer>
                <div className="map-hint"><MapPin size={14} /> Click the map to set property coordinates</div>
              </div>
              <div className="map-footer">
                <div><span className="footer-label">PROPERTY COORDINATES</span><strong><MapPin size={14} /> {Number(form.latitude).toFixed(5)}, {Number(form.longitude).toFixed(5)}</strong></div>
                <span className="coordinates">WGS84 · decimal degrees</span>
              </div>
            </article>

            <form className="risk-card property-form" onSubmit={submitAssessment}>
              <div className="risk-card-header"><div><span className="panel-kicker">INSURER INPUT</span><h3>Property information</h3></div><Building2 size={19} color="#168b72" /></div>

              <div className="form-section-title">Property identification</div>
              <label className="form-field">Property / building name<input name="name" value={form.name} onChange={updateField} required maxLength="160" placeholder="e.g. Green View Apartments" /></label>
              <label className="form-field">Property address<input name="address" value={form.address} onChange={updateField} required maxLength="255" placeholder="Street, plot or local address" /></label>
              <div className="form-two-columns">
                <label className="form-field">Neighbourhood<input name="neighbourhood" value={form.neighbourhood} onChange={updateField} placeholder="e.g. Bwaise" /></label>
                <label className="form-field">Property type<select name="property_type" value={form.property_type} onChange={updateField}>
                  <option value="residential">Residential</option><option value="commercial">Commercial</option><option value="mixed_use">Mixed use</option><option value="industrial">Industrial</option><option value="other">Other</option>
                </select></label>
              </div>

              <div className="form-section-title">Building characteristics</div>
              <div className="form-two-columns">
                <label className="form-field">Year built<input name="building_year" type="number" min="1800" max={new Date().getFullYear()} value={form.building_year} onChange={updateField} placeholder="e.g. 2012" /></label>
                <label className="form-field">Number of floors<input name="number_of_floors" type="number" min="1" max="200" value={form.number_of_floors} onChange={updateField} required /></label>
              </div>
              <label className="form-checkbox"><input type="checkbox" name="has_basement" checked={form.has_basement} onChange={updateField} /> <span>Property has a basement</span></label>
              <label className="form-field">Observed drainage condition<select name="drainage_condition" value={form.drainage_condition} onChange={updateField}>
                <option value="unknown">Not assessed / unknown</option><option value="good">Good</option><option value="fair">Fair</option><option value="poor">Poor</option>
              </select></label>

              <div className="form-section-title">Map coordinates</div>
              <div className="form-two-columns">
                <label className="form-field">Latitude<input name="latitude" type="number" step="any" min="-90" max="90" value={form.latitude} onChange={(event) => { updateField(event); setSelectedLocation((p) => ({ ...p, lat: Number(event.target.value) })); }} required /></label>
                <label className="form-field">Longitude<input name="longitude" type="number" step="any" min="-180" max="180" value={form.longitude} onChange={(event) => { updateField(event); setSelectedLocation((p) => ({ ...p, lon: Number(event.target.value) })); }} required /></label>
              </div>
              <label className="form-field">Assessor notes<textarea name="notes" value={form.notes} onChange={updateField} rows="2" placeholder="Optional property observations..." /></label>

              <button className="assessment-submit" type="submit" disabled={loading}>
                {loading ? "Assessing property…" : <><ShieldCheck size={17} /> Run flood risk assessment</>}
              </button>
              <p className="form-footnote">The assessment uses forecast-grid weather data and verified flood-event records currently stored in Climoris.</p>
            </form>
          </section>

          {assessment && <section className="assessment-result-section">
            <div className="section-heading"><div><h2>Assessment result</h2><p>Assessment #{assessment.id} · {new Date(assessment.assessed_at).toLocaleString()}</p></div><span className="live-tag"><CheckCircle2 size={14} /> SAVED</span></div>
            <article className="result-card">
              <div className="result-summary">
                <div className={`risk-ring ${riskTone(assessment.risk_level)}`} style={{ "--score": `${assessment.risk_score * 3.6}deg` }}>
                  <div className="risk-ring-inner"><strong>{assessment.risk_score}</strong><small>of 100</small></div>
                </div>
                <div className="result-summary-copy">
                  <span className={`risk-pill ${riskTone(assessment.risk_level)}`}>{riskLabel(assessment.risk_level)} exposure</span>
                  <h3>{assessment.property.name}</h3>
                  <p>{assessment.property.address} · {assessment.property.neighbourhood || "Neighbourhood not supplied"}</p>
                  <span className="result-method">Preliminary screening index · {assessment.methodology_version}</span>
                </div>
                <div className="completeness"><strong>{assessment.data_completeness}%</strong><small>Data completeness</small></div>
              </div>

              <div className="result-columns">
                <div>
                  <h3><Activity size={16} /> Risk factor breakdown</h3>
                  {assessment.factor_breakdown.map((factor) => <div className="result-factor" key={factor.name}>
                    <div className="result-factor-top"><strong>{factor.name}</strong><span className={`factor-impact ${factor.impact}`}>{factor.impact}</span></div>
                    <div className="factor-meter"><span style={{ width: `${factor.score}%` }} /></div>
                    <p>{factor.value}</p><small>{factor.explanation}</small>
                  </div>)}
                </div>
                <div>
                  <h3><CloudRain size={16} /> Weather snapshot</h3>
                  <div className="weather-summary">
                    <div><span>Temperature</span><strong>{assessment.weather_snapshot.current?.temperature_2m ?? "—"}°C</strong></div>
                    <div><span>Humidity</span><strong>{assessment.weather_snapshot.current?.relative_humidity_2m ?? "—"}%</strong></div>
                    <div><span>Current precipitation</span><strong>{assessment.weather_snapshot.current?.precipitation ?? "—"} mm</strong></div>
                    <div><span>Forecast grid</span><strong>{Number(assessment.weather_snapshot.latitude).toFixed(3)}, {Number(assessment.weather_snapshot.longitude).toFixed(3)}</strong></div>
                  </div>
                  <h3 className="evidence-heading"><Waves size={16} /> Nearby verified flood evidence</h3>
                  {assessment.flood_evidence.length ? assessment.flood_evidence.map((event) => <div className="evidence-item" key={event.id}>
                    <strong>{event.title}</strong><span>{event.event_date} · {event.distance_km} km · {event.severity}</span><small>Source: {event.source_name} {event.source_url && <a href={event.source_url} target="_blank" rel="noreferrer">View source</a>}</small>
                  </div>) : <p className="no-evidence">No verified flood-event records are currently stored within 5 km. This is missing evidence, not proof that flooding has never occurred.</p>}
                </div>
              </div>

              <div className="result-columns result-bottom">
                <div><h3><CheckCircle2 size={16} /> Recommended next steps</h3><ul className="recommendation-list">{assessment.recommendations.map((item, index) => <li key={index}>{item}</li>)}</ul></div>
                <div><h3><ShieldCheck size={16} /> Assessment limitations</h3><ul className="limitation-list">{assessment.limitations.map((item, index) => <li key={index}>{item}</li>)}</ul></div>
              </div>
              <div className="result-disclaimer"><ShieldCheck size={16} /> This score is a preliminary rule-based screening indicator, not a calibrated probability of flooding or a binding insurance underwriting decision.</div>
            </article>
          </section>}

          <section className="bottom-grid" id="assessment-history">
            <article className="history-card">
              <div className="card-heading"><div><h3>Assessment history</h3><p>Recent property assessments saved in the Climoris database.</p></div><button className="text-action" onClick={loadHistory}>Refresh</button></div>
              {history.length === 0 ? <div className="empty-state"><FileText size={22} /><strong>No assessments recorded yet</strong><span>Complete the property form to create the first assessment.</span></div> :
                <div className="history-list">{history.map((item) => <button className="history-row" key={item.id} onClick={() => openAssessment(item.id)}>
                  <span className="history-pin"><MapPin size={16} /></span><span className="history-name"><strong>{item.property.name}</strong><small>{new Date(item.assessed_at).toLocaleString()}</small></span><span className={`history-risk ${riskTone(item.risk_level)}`}>{item.risk_score} · {riskLabel(item.risk_level)}</span><ChevronRight size={16} />
                </button>)}</div>}
            </article>
            <article className="insight-card">
              <div className="insight-top"><span className="insight-icon"><Droplets size={17} /></span><span className="panel-kicker">CLIMORIS METHODOLOGY</span></div>
              <h3>Evidence before underwriting.</h3>
              <p>Weather forecasts, verified flood reports and property characteristics are shown separately so insurers can understand what drives each preliminary score.</p>
              <div className="insight-decoration"><Waves size={72} /></div>
            </article>
          </section>

          <footer className="page-footer"><span>© 2026 Climoris · Geospatial flood intelligence</span><span><span className="footer-status-dot" /> Connected to Climoris API</span></footer>
        </div>
      </main>
    </div>
  );
}
