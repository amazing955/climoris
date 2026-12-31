// React hooks help us store dashboard state and run browser-side effects.
import { useEffect, useMemo, useState } from "react";

// Leaflet provides the interactive map; React Leaflet connects it to React.
import { CircleMarker, MapContainer, TileLayer, useMap, useMapEvents } from "react-leaflet";

// Icons keep the interface consistent without using image files.
import {
  Activity, ArrowDownRight, ArrowUpRight, Bell, Building2, CalendarDays,
  Check, ChevronDown, ChevronRight, CircleHelp, CloudRain, Compass,
  Download, Droplets, FileText, Filter, Home, Layers3, LocateFixed,
  MapPin, Menu, MoreHorizontal, Plus, Search, Settings, ShieldCheck,
  SlidersHorizontal, Sparkles, Waves, Wind, X
} from "lucide-react";

// Leaflet's stylesheet is required for map controls and map layout.
import "leaflet/dist/leaflet.css";

// Kampala is the initial map centre used before a user selects a property.
const KAMPALA_CENTER = [0.3476, 32.5825];

// These sample places make it easy to try the dashboard without typing coordinates.
const SAMPLE_PLACES = [
  { name: "Bwaise, Kampala", lat: 0.3568, lon: 32.5592 },
  { name: "Kalerwe, Kampala", lat: 0.3606, lon: 32.5854 },
  { name: "Kireka, Kampala", lat: 0.3224, lon: 32.6442 },
  { name: "Nakivubo, Kampala", lat: 0.3112, lon: 32.5845 },
  { name: "Kololo, Kampala", lat: 0.3334, lon: 32.5901 },
  { name: "Ntinda, Kampala", lat: 0.3581, lon: 32.6103 }
];

// Keep all navigation labels in one place so the sidebar is easy to maintain.
const NAV_ITEMS = [
  { label: "Overview", icon: Home, active: true },
  { label: "Risk assessment", icon: Activity },
  { label: "Properties", icon: Building2 },
  { label: "Flood events", icon: Waves },
  { label: "Weather intelligence", icon: CloudRain },
  { label: "Reports", icon: FileText }
];

// Turn a number into a readable risk label and matching visual style.
function getRiskLevel(score) {
  if (score >= 70) return { label: "High", tone: "high" };
  if (score >= 40) return { label: "Moderate", tone: "moderate" };
  return { label: "Low", tone: "low" };
}

// This is deliberately a transparent demo formula, not a trained flood model.
// Later, the backend will replace this function with validated geospatial analysis.
function assessLocation(place) {
  const name = (place.name || "").toLowerCase();

  // Known example neighbourhoods receive illustrative scores for interface testing.
  const knownAreaScores = [
    { words: ["bwaise", "kalerwe", "nakivubo"], score: 78 },
    { words: ["kireka"], score: 66 },
    { words: ["ntinda"], score: 43 },
    { words: ["kololo", "nagasero", "naguru"], score: 24 }
  ];

  const matchedArea = knownAreaScores.find((area) =>
    area.words.some((word) => name.includes(word))
  );

  // Coordinates create a repeatable score for places without a known sample label.
  const coordinateVariation = Math.abs(
    Math.round((place.lat * 1000 + place.lon * 100) % 29)
  );
  const score = Math.min(94, Math.max(18, matchedArea?.score ?? 35 + coordinateVariation));

  // The following factors are sample values to demonstrate the risk explanation panel.
  const factors = [
    { label: "Terrain elevation", value: score >= 65 ? "Low-lying" : score >= 40 ? "Mixed terrain" : "Higher ground", impact: score >= 65 ? "High" : "Moderate", icon: Layers3 },
    { label: "Waterway proximity", value: score >= 65 ? "Near drainage channel" : "Moderate distance", impact: score >= 65 ? "High" : "Low", icon: Waves },
    { label: "Rainfall exposure", value: score >= 65 ? "Elevated exposure" : "Seasonal exposure", impact: score >= 65 ? "High" : "Moderate", icon: CloudRain },
    { label: "Historical flood evidence", value: matchedArea ? "Sample flood-prone area" : "Evidence not yet verified", impact: matchedArea ? "High" : "Unknown", icon: Activity }
  ];

  return {
    ...place,
    score,
    ...getRiskLevel(score),
    factors,
    assessedAt: new Date().toISOString()
  };
}

// Listen for map clicks and send the selected coordinates back to the dashboard.
function MapClickHandler({ onSelect }) {
  useMapEvents({
    click(event) {
      onSelect({
        name: "Selected map location",
        lat: event.latlng.lat,
        lon: event.latlng.lng
      });
    }
  });

  return null;
}

// Move the map when a new search result or browser location is selected.
function MapFocus({ position }) {
  const map = useMap();

  useEffect(() => {
    if (position) map.flyTo([position.lat, position.lon], 15, { duration: 1.1 });
  }, [map, position]);

  return null;
}

// Reusable statistic card keeps the dashboard markup clean and consistent.
function StatCard({ title, value, detail, icon: Icon, trend, tone = "blue" }) {
  return (
    <article className="stat-card">
      <div className="stat-top">
        <span className={`stat-icon ${tone}`}><Icon size={18} /></span>
        <span className="stat-menu"><MoreHorizontal size={18} /></span>
      </div>
      <p className="stat-title">{title}</p>
      <div className="stat-value-row">
        <strong>{value}</strong>
        {trend && <span className={trend.startsWith("+") ? "trend positive" : "trend neutral"}>{trend.startsWith("+") ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}{trend}</span>}
      </div>
      <p className="stat-detail">{detail}</p>
    </article>
  );
}

// The main component owns the selected place, search, assessment and history state.
export default function App() {
  const [selectedPlace, setSelectedPlace] = useState({
    name: "Bwaise, Kampala",
    lat: 0.3568,
    lon: 32.5592
  });
  const [assessment, setAssessment] = useState(() => assessLocation({
    name: "Bwaise, Kampala", lat: 0.3568, lon: 32.5592
  }));
  const [query, setQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const [history, setHistory] = useState(() => {
    // Read previous demo assessments from this browser, if they exist.
    try {
      return JSON.parse(localStorage.getItem("climoris-assessment-history") || "[]");
    } catch {
      return [];
    }
  });
  const [notice, setNotice] = useState("");
  const [activeNav, setActiveNav] = useState("Overview");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Persist assessment history locally; no user account or server is required.
  useEffect(() => {
    localStorage.setItem("climoris-assessment-history", JSON.stringify(history));
  }, [history]);

  // Calculate the display values from the current assessment instead of duplicating state.
  const riskSummary = useMemo(() => getRiskLevel(assessment.score), [assessment.score]);

  // Search OpenStreetMap's public geocoder for a building, area, address or coordinate.
  async function handleSearch(event) {
    event.preventDefault();
    const searchText = query.trim();

    if (!searchText) {
      setNotice("Enter a building name, area, address or coordinates first.");
      return;
    }

    // Allow users to paste coordinates in the form: latitude, longitude.
    const coordinateMatch = searchText.match(/^(-?\d+(?:\.\d+)?)[,\s]+(-?\d+(?:\.\d+)?)$/);
    if (coordinateMatch) {
      const lat = Number(coordinateMatch[1]);
      const lon = Number(coordinateMatch[2]);

      if (lat >= -90 && lat <= 90 && lon >= -180 && lon <= 180) {
        choosePlace({ name: "Coordinates entered", lat, lon });
        setSearchResults([]);
        return;
      }
    }

    setIsSearching(true);
    setNotice("");

    try {
      // Nominatim returns real map locations; it is an external service, not our backend.
      const params = new URLSearchParams({
        q: searchText,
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

      if (results.length === 0) {
        // Offer local sample places when the geocoder has no matching result.
        const localMatches = SAMPLE_PLACES.filter((place) =>
          place.name.toLowerCase().includes(searchText.toLowerCase())
        );
        setSearchResults(localMatches);
        if (localMatches.length === 0) setNotice("No matching location found. Try a Kampala neighbourhood or coordinates.");
      }
    } catch (error) {
      setNotice(error.message || "Could not search for that location.");
    } finally {
      setIsSearching(false);
    }
  }

  // Select a place, run the demo assessment and add it to recent history.
  function choosePlace(place) {
    const cleanPlace = {
      name: place.name || "Selected location",
      lat: Number(place.lat),
      lon: Number(place.lon)
    };

    setSelectedPlace(cleanPlace);
    const result = assessLocation(cleanPlace);
    setAssessment(result);
    setHistory((previous) => [
      result,
      ...previous.filter((item) => !(item.lat === result.lat && item.lon === result.lon))
    ].slice(0, 8));
    setSearchResults([]);
    setQuery(cleanPlace.name);
    setNotice("Demo risk assessment completed.");
  }

  // Use the browser's geolocation API only after the user presses the locate button.
  function locateMe() {
    if (!navigator.geolocation) {
      setNotice("Your browser does not support location services.");
      return;
    }

    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        choosePlace({
          name: "My current location",
          lat: position.coords.latitude,
          lon: position.coords.longitude
        });
        setIsLocating(false);
      },
      () => {
        setNotice("Location permission was denied or your position could not be found.");
        setIsLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

  // Sidebar items outside the first working dashboard show a clear placeholder message.
  function handleNavigation(label) {
    setActiveNav(label);
    setMobileMenuOpen(false);
    if (label !== "Overview" && label !== "Risk assessment") {
      setNotice(`${label} is planned for a later development phase.`);
    } else {
      setNotice("");
    }
  }

  // Keep the sidebar as a separate render block so the main layout stays readable.
  const sidebar = (
    <aside className={`sidebar ${mobileMenuOpen ? "sidebar-open" : ""}`}>
      <div className="brand">
        <div className="brand-mark"><Waves size={22} strokeWidth={2.3} /></div>
        <div><strong>climoris<span>.</span></strong><small>FLOOD INTELLIGENCE</small></div>
        <button className="mobile-close" onClick={() => setMobileMenuOpen(false)} aria-label="Close menu"><X size={20} /></button>
      </div>

      <div className="workspace-label">WORKSPACE</div>
      <nav className="main-nav" aria-label="Main navigation">
        {NAV_ITEMS.map(({ label, icon: Icon }) => (
          <button key={label} className={activeNav === label ? "nav-item active" : "nav-item"} onClick={() => handleNavigation(label)}>
            <Icon size={18} /><span>{label}</span>
            {label === "Risk assessment" && <span className="nav-new">NEW</span>}
          </button>
        ))}
      </nav>

      <div className="sidebar-divider" />
      <div className="workspace-label">MANAGE</div>
      <nav className="main-nav">
        <button className="nav-item" onClick={() => setNotice("Settings are planned for a later development phase.")}><Settings size={18} /><span>Settings</span></button>
        <button className="nav-item" onClick={() => setNotice("Help centre is planned for a later development phase.")}><CircleHelp size={18} /><span>Help centre</span></button>
      </nav>

      <div className="sidebar-bottom">
        <div className="data-status"><span className="status-dot" /><div><strong>Demo environment</strong><small>Frontend simulation only</small></div></div>
        <div className="profile-row">
          <div className="avatar">C</div>
          <div className="profile-copy"><strong>Climoris workspace</strong><small>Local session</small></div>
          <MoreHorizontal size={18} />
        </div>
      </div>
    </aside>
  );

  return (
    <div className="app-shell">
      {sidebar}
      {mobileMenuOpen && <button className="mobile-backdrop" onClick={() => setMobileMenuOpen(false)} aria-label="Close navigation" />}

      <main className="main-content">
        <header className="topbar">
          <div className="topbar-left">
            <button className="mobile-menu" onClick={() => setMobileMenuOpen(true)} aria-label="Open menu"><Menu size={21} /></button>
            <div className="breadcrumb">Workspace <ChevronRight size={14} /> <strong>{activeNav}</strong></div>
          </div>
          <div className="topbar-actions">
            <span className="date-label"><CalendarDays size={15} /> {new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short", year: "numeric" }).format(new Date())}</span>
            <button className="icon-button notification-button" aria-label="Notifications" onClick={() => setNotice("You are all caught up. Notifications will appear here when enabled.")}><Bell size={18} /><i /></button>
            <div className="top-avatar">C</div>
          </div>
        </header>

        <div className="page-content">
          <section className="welcome-row">
            <div>
              <div className="eyebrow"><span className="eyebrow-line" /> FLOOD RISK INTELLIGENCE</div>
              <h1>Good afternoon<span>,</span> welcome back.</h1>
              <p className="page-subtitle">Understand location-based flood exposure across Kampala.</p>
            </div>
            <button className="outline-button" onClick={() => setNotice("Report exports will be enabled when the reporting module is built.")}><Download size={16} /> Export overview</button>
          </section>

          {notice && (
            <div className="notice" role="status">
              <span>{notice}</span>
              <button onClick={() => setNotice("")} aria-label="Dismiss message"><X size={16} /></button>
            </div>
          )}

          <section className="stats-grid" aria-label="Dashboard summary">
            <StatCard title="Locations assessed" value={Math.max(history.length, 1)} detail="In this browser session" icon={MapPin} trend="+12.5%" />
            <StatCard title="High-risk locations" value="03" detail="Illustrative sample areas" icon={Activity} tone="orange" />
            <StatCard title="Weather watch" value="Moderate" detail="Sample rainfall indicator" icon={CloudRain} tone="purple" />
            <StatCard title="Data coverage" value="68%" detail="Demo data completeness" icon={Layers3} tone="green" />
          </section>

          <section className="section-heading">
            <div><h2>Location risk assessment</h2><p>Search for a property or select a point directly on the map.</p></div>
            <span className="live-tag"><span /> INTERACTIVE MAP</span>
          </section>

          <section className="assessment-layout">
            <div className="map-card">
              <div className="map-toolbar">
                <form className="search-form" onSubmit={handleSearch}>
                  <Search size={18} />
                  <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search building, area or coordinates..." aria-label="Search location" />
                  {query && <button type="button" className="clear-search" onClick={() => { setQuery(""); setSearchResults([]); }} aria-label="Clear search"><X size={15} /></button>}
                  <button type="submit" className="search-submit" disabled={isSearching}>{isSearching ? "Searching..." : "Search"}</button>
                </form>
                <button className="locate-button" onClick={locateMe} disabled={isLocating}><LocateFixed size={16} /> {isLocating ? "Locating..." : "Locate me"}</button>
              </div>

              {searchResults.length > 0 && (
                <div className="search-results">
                  <div className="results-heading">SEARCH RESULTS <button onClick={() => setSearchResults([])}><X size={14} /></button></div>
                  {searchResults.map((place, index) => (
                    <button className="search-result" key={`${place.lat}-${place.lon}-${index}`} onClick={() => choosePlace(place)}>
                      <MapPin size={16} /><span><strong>{place.name}</strong><small>{place.fullName || `${place.lat.toFixed(4)}, ${place.lon.toFixed(4)}`}</small></span><ChevronRight size={16} />
                    </button>
                  ))}
                </div>
              )}

              <div className="map-wrapper">
                <MapContainer center={KAMPALA_CENTER} zoom={13} scrollWheelZoom className="leaflet-map">
                  <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  />
                  <MapClickHandler onSelect={choosePlace} />
                  <MapFocus position={selectedPlace} />
                  <CircleMarker center={[selectedPlace.lat, selectedPlace.lon]} radius={10} pathOptions={{ color: "#ffffff", weight: 3, fillColor: "#168b72", fillOpacity: 1 }}>
                  </CircleMarker>
                </MapContainer>
                <div className="map-hint"><MapPin size={14} /> Click anywhere on the map to assess a location</div>
                <div className="map-legend">
                  <strong>RISK ZONES</strong>
                  <span><i className="legend-dot low-dot" /> Low</span>
                  <span><i className="legend-dot moderate-dot" /> Moderate</span>
                  <span><i className="legend-dot high-dot" /> High</span>
                </div>
                <button className="map-layers" onClick={() => setNotice("Map layer controls will be connected to real geospatial datasets later.")} aria-label="Map layers"><Layers3 size={18} /></button>
              </div>

              <div className="map-footer">
                <div><span className="footer-label">SELECTED LOCATION</span><strong><MapPin size={14} /> {selectedPlace.name}</strong></div>
                <div className="coordinates">{selectedPlace.lat.toFixed(5)}, {selectedPlace.lon.toFixed(5)}</div>
              </div>
            </div>

            <aside className="risk-card">
              <div className="risk-card-header">
                <div><span className="panel-kicker">ASSESSMENT RESULT</span><h3>Flood risk profile</h3></div>
                <button className="icon-button small" aria-label="More assessment options" onClick={() => setNotice("Assessment options will be available in a later phase.")}><MoreHorizontal size={19} /></button>
              </div>

              <div className="risk-score-area">
                <div className={`risk-ring ${riskSummary.tone}`} style={{ "--score": `${assessment.score * 3.6}deg` }}>
                  <div className="risk-ring-inner"><strong>{assessment.score}</strong><small>of 100</small></div>
                </div>
                <div className="risk-score-copy">
                  <span className={`risk-pill ${riskSummary.tone}`}>{riskSummary.label} risk</span>
                  <h4>{riskSummary.label === "High" ? "Elevated flood exposure" : riskSummary.label === "Moderate" ? "Some flood exposure" : "Lower flood exposure"}</h4>
                  <p>Illustrative score for the selected location.</p>
                </div>
              </div>

              <div className="risk-divider" />
              <div className="factor-heading"><strong>Key risk factors</strong><button onClick={() => setNotice("Risk factors are simulated sample values, not verified measurements.")}>How it works <ChevronRight size={13} /></button></div>
              <div className="factor-list">
                {assessment.factors.map(({ label, value, impact, icon: Icon }) => (
                  <div className="factor-row" key={label}>
                    <span className="factor-icon"><Icon size={16} /></span>
                    <div className="factor-copy"><strong>{label}</strong><small>{value}</small></div>
                    <span className={`factor-impact ${impact.toLowerCase()}`}>{impact}</span>
                  </div>
                ))}
              </div>
              <div className="risk-disclaimer"><ShieldCheck size={15} /><span>Demo assessment only. Not a verified flood forecast or insurance decision.</span></div>
            </aside>
          </section>

          <section className="bottom-grid">
            <article className="history-card">
              <div className="card-heading"><div><h3>Recent assessments</h3><p>Your latest location checks on this device.</p></div><button className="text-action" onClick={() => setHistory([])}>Clear history</button></div>
              {history.length === 0 ? (
                <div className="empty-state"><MapPin size={22} /><strong>No saved assessments yet</strong><span>Search for a place or click the map to begin.</span></div>
              ) : (
                <div className="history-list">
                  {history.slice(0, 4).map((item, index) => (
                    <button className="history-row" key={`${item.lat}-${item.lon}-${index}`} onClick={() => choosePlace(item)}>
                      <span className="history-pin"><MapPin size={16} /></span>
                      <span className="history-name"><strong>{item.name}</strong><small>{new Date(item.assessedAt).toLocaleString()}</small></span>
                      <span className={`history-risk ${item.tone}`}>{item.label}</span>
                      <ChevronRight size={16} />
                    </button>
                  ))}
                </div>
              )}
            </article>

            <article className="insight-card">
              <div className="insight-top"><span className="insight-icon"><Sparkles size={17} /></span><span className="panel-kicker">CLIMORIS INSIGHT</span></div>
              <h3>Location tells a bigger story.</h3>
              <p>Flood exposure is shaped by terrain, waterways, drainage, rainfall and past flood events — not just the value of a building.</p>
              <button onClick={() => setNotice("The full geospatial factor explorer is planned for a later development phase.")}>Explore risk factors <ChevronRight size={15} /></button>
              <div className="insight-decoration"><Waves size={72} /></div>
            </article>
          </section>

          <footer className="page-footer">
            <span>© 2026 Climoris · Geospatial flood intelligence</span>
            <span><span className="footer-status-dot" /> Frontend demo environment</span>
          </footer>
        </div>
      </main>
    </div>
  );
}
