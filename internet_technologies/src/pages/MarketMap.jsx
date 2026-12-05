import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { APIProvider, Map, AdvancedMarker, Pin } from "@vis.gl/react-google-maps";
import { PageHeader, Pill } from "../components/Ui.jsx";
import { stalls, essentials, marketImage, categories } from "../data.js";
import { getVendors, recordDirectionRequest } from "../.config/api.js";

// Create the category filters.
const FILTERS = ["All", ...categories];

// Paisley Abbey location.
const MARKET_LOCATION = {
  lat: 55.8456,
  lng: -4.4239,
};

// Google Maps API key from the .env file.
const GOOGLE_MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;

// Main component for displaying the interactive market map.
export default function MarketMap() {
  const [vendors, setVendors] = useState([]);
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState("A12");
  const [showRoute, setShowRoute] = useState(false);
  const [error, setError] = useState("");

  // Load the vendor information when the map page first appears.
  useEffect(() => {
    getVendors()
      .then(setVendors)
      .catch((err) => setError(err.message));
  }, []);

  // Find the vendor whose stall number matches the selected stall.
  const vendor = vendors.find((v) => v.stall === selected);

  // Filter vendors using the selected category and search text.
  const visibleVendors = vendors.filter((v) => {
    const text = `${v.name} ${v.category} ${v.stall || ""}`.toLowerCase();

    return (filter === "All" || v.category === filter) &&
      text.includes(search.toLowerCase());
  });

  // Return only the stalls that belong to a particular map row.
  const stallsIn = (row) => stalls.filter((s) => s.row === row);

  // Get all stalls on the right side of the illustrated map.
  const rightStalls = stallsIn("right");

  // Select a stall and hide any previously displayed directions.
  function selectStall(id) {
    setSelected(id);
    setShowRoute(false);
  }

  // Record the direction request for the selected vendor.
  async function showDirections() {
    try {
      await recordDirectionRequest(vendor.id);
      setShowRoute(true);
      setError("");
    } catch (err) {
      setError(err.message);
    }
  }

  // Create a reusable button for displaying a stall.
  function stallButton(stall, extraClass = "") {
    const active = selected === stall.id ? "stall-active" : "";

    return (
      <button
        key={stall.id}
        className={`stall ${extraClass} ${active}`}
        onClick={() => selectStall(stall.id)}
      >
        {stall.id}
      </button>
    );
  }

  return (
    <>
      <PageHeader
        title={showRoute ? "A little closer to your next discovery." : "Find your way to the festive."}
        subtitle="Explore every little corner of the market. Your next discovery is just a stroll away."
      />

      <div className="map-layout">

        {/* Sidebar containing search, filters and vendor information. */}
        <aside className="map-sidebar">

          <input
            className="input"
            placeholder="Search stalls or places"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          {error && <p role="alert" className="muted">{error}</p>}

          {/* Category filters. */}
          <div>
            <span className="label map-label">Show on map</span>
            <div className="row wrap">
              {FILTERS.map((f) => (
                <Pill
                  key={f}
                  active={filter === f}
                  onClick={() => setFilter(f)}
                >
                  {f}
                </Pill>
              ))}
            </div>
          </div>

          {/* Market facilities. */}
          <div>
            <span className="label map-label">Market essentials</span>
            <div className="essentials">
              {essentials.map((e) => (
                <div key={e.title} className="row">
                  <div className="icon-box">{e.icon}</div>
                  <div>
                    <strong>{e.title}</strong>
                    <small className="muted">{e.note}</small>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Selected vendor information. */}
          {vendor && (
            <div className="card panel selected-vendor">
              <div className="row">
                <div className="vendor-thumb">
                  <img src={marketImage(vendor.image)} alt={vendor.name} />
                </div>
                <div>
                  <strong>{vendor.name}</strong>
                  <small className="muted">
                    Stall {vendor.stall} · {vendor.category}
                  </small>
                </div>
              </div>

              <p className="muted">
                {vendor.blurb.charAt(0).toUpperCase() + vendor.blurb.slice(1)}.
              </p>

              <Link to={`/vendors/${vendor.id}`} className="btn btn-primary">
                View vendor →
              </Link>
            </div>
          )}

          {/* Vendors matching the search and category. */}
          <div>
            <span className="label map-label">Makers on the map</span>

            {visibleVendors.length ? (
              visibleVendors.map((v) => (
                <button
                  key={v.id}
                  className="side-link side-link-button"
                  onClick={() => v.stall && selectStall(v.stall)}
                >
                  {v.name} · {v.stall || "Stall to be confirmed"}
                </button>
              ))
            ) : (
              <p className="muted">No matching stalls.</p>
            )}
          </div>
        </aside>

        {/* Display the illustrated map and Google Map alongside each other. */}
        <div
          className="map-visuals"
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 420px), 1fr))",
            gap: "1rem",
            alignItems: "start",
            minWidth: 0,
          }}
        >

          {/* routes throughout the Market Map */}
          <div className="map-canvas">

            <div className="map-note">
              ↗ Step-free routes throughout the market
            </div>

           {/* Map of Paisley Abbey */}
            <div className="map-abbey">
              <div>Paisley Abbey</div>
              <small>Historic heart of Paisley</small>
            </div>

            {/* Top row of stalls. */}
            <div className="top-row">
              {vendor && (
                <div className="stall-tooltip">
                  {selected} · {vendor.name}
                </div>
              )}

              <div className="stall-mini-grid">
                {stallsIn("top").map((s) => stallButton(s))}
              </div>
            </div>

            <p className="label map-street">Abbey Close</p>

            {/* Bottom section of t map. */}
            <div className="map-bottom">

              <div className="map-left">
                <div className="map-icon map-icon-green" title="Information">
                  i
                </div>
                <div className="map-icon map-icon-green" title="Parking">
                  P
                </div>
              </div>

              <div className="map-middle">
                <div className="stall-mini-grid">
                  {stallsIn("bottom").map((s) => stallButton(s))}
                </div>

                <div className="map-stage">♫ Abbey Stage</div>
                <p className="label">Makers' Lane</p>
              </div>

              <div className="map-right">
                {rightStalls.slice(0, 3).map((s) =>
                  stallButton(s, "stall-food")
                )}

                <div className="map-icon map-icon-blue">WC</div>

                {rightStalls.slice(3).map((s) =>
                  stallButton(s, "stall-food")
                )}
              </div>
            </div>

            {/* Directions to the market. */}
            {showRoute ? (
              <div className="route-card">
                <h3>Directions to {vendor.name}</h3>

                <p className="muted">
                  Open Google Maps to navigate to Paisley Abbey, where the
                  Christmas Market is located.
                </p>

              {/* Open Google Maps and set the destination to Paisley Abbey */}
                <button
                  className="btn btn-primary"
                  onClick={() =>
                    window.open(
                      "https://www.google.com/maps/dir/?api=1&destination=55.8456%2C-4.4239",
                      "_blank",
                      "noopener,noreferrer"
                    )
                  }
                >
                  Open directions in Google Maps
                </button>

                <button
                  className="btn btn-light"
                  onClick={() => setShowRoute(false)}
                >
                  Hide route
                </button>
              </div>
            ) : (
              <button
                className="btn btn-light"
                onClick={showDirections}
                disabled={!vendor}
              >
                Show route to {selected}
              </button>
            )}

            {/*  map legend. */}
            <div className="map-legend">
              <span>● Makers</span>
              <span>● Food &amp; drink</span>
              <span>♫ Attractions</span>
              <span>P Parking</span>
            </div>
          </div>

          {/* Google Map */}
          <section
            className="google-map-panel"
            style={{
              background: "#fff",
              border: "1px solid #e8eaf0",
              borderRadius: "16px",
              padding: "1rem",
              minWidth: 0,
            }}
          >
            <h3>Find the Christmas Market</h3>

            <p className="muted">
              Explore the market's location at Paisley Abbey using Google Maps.
              Use the illustrated map alongside it to find individual stalls.
            </p>

            {GOOGLE_MAPS_API_KEY ? (
              <APIProvider apiKey={GOOGLE_MAPS_API_KEY}>
                <div
                  style={{
                    width: "100%",
                    height: "480px",
                    borderRadius: "12px",
                    overflow: "hidden",
                  }}
                >
                  <Map
                    defaultCenter={MARKET_LOCATION}
                    defaultZoom={16}
                    mapId="DEMO_MAP_ID"
                    gestureHandling="cooperative"
                    fullscreenControl={true}
                    streetViewControl={false}
                    mapTypeControl={false}
                  >
                    <AdvancedMarker position={MARKET_LOCATION}>
                      <Pin
                        background="#5278D8"
                        borderColor="#ffffff"
                        glyphColor="#ffffff"
                      />
                    </AdvancedMarker>
                  </Map>
                </div>
              </APIProvider>
            ) : (
              <p role="alert" className="muted">
                Google Maps could not load because the VITE_GOOGLE_MAPS_API_KEY API key is missing.
              </p>
            )}

            <p className="muted" style={{ marginTop: "0.75rem" }}>
              <strong>Location:</strong> Paisley Abbey, Paisley, Scotland.
            </p>
          </section>
        </div>
      </div>
    </>
  );
}
