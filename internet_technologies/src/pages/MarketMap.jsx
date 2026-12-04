import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { PageHeader, Pill } from "../components/Ui.jsx";
import { stalls, essentials, marketImage, categories } from "../data.js";
import { getVendors, recordDirectionRequest } from "../.config/api.js";

// Create the category filters.
// "All" allows visitors to display every category.
const FILTERS = ["All", ...categories];

// Main component for displaying the interactive market map.
export default function MarketMap() {
  // Stores the list of vendors loaded from the API.
  const [vendors, setVendors] = useState([]);

  // Stores the category currently selected by the visitor.
  const [filter, setFilter] = useState("All");

  // Stores the text entered into the search box.
  const [search, setSearch] = useState("");

  // Stores the stall currently selected on the map.
  const [selected, setSelected] = useState("A12");

  // Controls whether the directions route is displayed.
  const [showRoute, setShowRoute] = useState(false);

  // Stores any error messages from the API.
  const [error, setError] = useState("");

  // Load the vendor information when the map page first appears.
  useEffect(() => {
    getVendors()
      // Save the returned vendor information in state.
      .then(setVendors)
      // Display an error if the request fails.
      .catch((err) => setError(err.message));
  }, []);

  // Find the vendor whose stall number matches the selected stall.
  const vendor = vendors.find((v) => v.stall === selected);

  // Filter the vendors using the selected category and search text.
  const visibleVendors = vendors.filter((v) => {
    // Combine the vendor name, category and stall number into one string.
    // This allows the search box to check all three values.
    const text = `${v.name} ${v.category} ${v.stall || ""}`.toLowerCase();

    // Keep the vendor if it matches the selected category
    // and contains the search text.
    return (filter === "All" || v.category === filter) && text.includes(search.toLowerCase());
  });

  // Return only the stalls that belong to a particular map row.
  const stallsIn = (row) => stalls.filter((s) => s.row === row);

  // Get all stalls that belong on the right side of the map.
  const rightStalls = stallsIn("right");

  // Runs when a visitor selects a stall.
  function selectStall(id) {
    // Update the selected stall.
    setSelected(id);

    // Hide any previously displayed directions.
    setShowRoute(false);
  }

  // Requests directions to the currently selected vendor.
  async function showDirections() {
    try {
      // Record the direction request using the selected vendor's ID.
      await recordDirectionRequest(vendor.id);

      // Display the route after the request succeeds.
      setShowRoute(true);

      // Clear any previous error message.
      setError("");
    } catch (err) {
      // Display an error if the direction request fails.
      setError(err.message);
    }
  }

  // Creates a reusable button for displaying a stall on the map.
  // extraClass allows different types of stalls to have different styling.
  function stallButton(stall, extraClass = "") {
    // Add a special CSS class if this stall is currently selected.
    const active = selected === stall.id ? "stall-active" : "";

    return (
      <button
        key={stall.id}
        className={`stall ${extraClass} ${active}`}
        // Select this stall when the visitor clicks the button.
        onClick={() => selectStall(stall.id)}
      >
        {stall.id}
      </button>
    );
  }

  return (
    <>
      {/* Display a different heading depending on whether directions are showing. */}
      <PageHeader
        title={showRoute ? "A little closer to your next discovery." : "Find your way to the festive."}
        subtitle="Explore every little corner of the market. Your next discovery is just a stroll away."
      />

      <div className="map-layout">

        {/* Sidebar containing the search, filters and vendor information. */}
        <aside className="map-sidebar">

          {/* Search for a vendor by name, category or stall number. */}
          <input
            className="input"
            placeholder="Search stalls or places"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          {/* Display an error if loading vendors or requesting directions fails. */}
          {error && <p role="alert" className="muted">{error}</p>}

          {/* Category filters for choosing which vendors to display. */}
          <div>
            <span className="label map-label">Show on map</span>
            <div className="row wrap">
              {FILTERS.map((f) => (
                // Create a filter button for each category.
                <Pill key={f} active={filter === f} onClick={() => setFilter(f)}>{f}</Pill>
              ))}
            </div>
          </div>

          {/* Display useful market facilities and information. */}
          <div>
            <span className="label map-label">Market essentials</span>
            <div className="essentials">
              {essentials.map((e) => (
                // Display each market essential with its icon, title and description.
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

          {/* Show the selected vendor's details if a matching vendor exists. */}
          {vendor && (
            <div className="card panel selected-vendor">
              <div className="row">
                <div className="vendor-thumb">
                  {/* Display the vendor's image and use their name as alternative text. */}
                  <img src={marketImage(vendor.image)} alt={vendor.name} />
                </div>
                <div>
                  <strong>{vendor.name}</strong>
                  <small className="muted">Stall {vendor.stall} · {vendor.category}</small>
                </div>
              </div>

              {/* Display the vendor description with its first letter capitalised. */}
              <p className="muted">{vendor.blurb.charAt(0).toUpperCase() + vendor.blurb.slice(1)}.</p>

              {/* Link to the selected vendor's individual profile page. */}
              <Link to={`/vendors/${vendor.id}`} className="btn btn-primary">View vendor →</Link>
            </div>
          )}

          {/* Display the vendors that match the current search and category filter. */}
          <div>
            <span className="label map-label">Makers on the map</span>
            {visibleVendors.length ? (
              visibleVendors.map((v) => (
                // Create a button for each matching vendor.
                <button
                  key={v.id}
                  className="side-link side-link-button"
                  // Select the vendor's stall when a stall number is available.
                  onClick={() => v.stall && selectStall(v.stall)}
                >
                  {v.name} · {v.stall || "Stall to be confirmed"}
                </button>
              ))
            ) : (
              // Display a message if no vendors match the search.
              <p className="muted">No matching stalls.</p>
            )}
          </div>
        </aside>

        {/* Main area containing the visual market map. */}
        <div className="map-canvas">

          {/* Information about accessible routes around the market. */}
          <div className="map-note">↗ Step-free routes throughout the market</div>

          {/* Display the location of Paisley Abbey on the map. */}
          <div className="map-abbey">
            <div>PAISLEY ABBEY</div>
            <small>Historic heart of Paisley</small>
          </div>

          {/* Top row of stalls on the map. */}
          <div className="top-row">
            {/* Show the selected stall number and vendor name when available. */}
            {vendor && <div className="stall-tooltip">{selected} · {vendor.name}</div>}

            {/* Display all stalls assigned to the top row. */}
            <div className="stall-mini-grid">{stallsIn("top").map((s) => stallButton(s))}</div>
          </div>

          {/* Label for the street running through the map. */}
          <p className="label map-street">Abbey Close</p>

          {/* Bottom section of the map, including facilities and more stalls. */}
          <div className="map-bottom">
            <div className="map-left">
              {/* Map icons for information and parking. */}
              <div className="map-icon map-icon-green" title="Information">i</div>
              <div className="map-icon map-icon-green" title="Parking">P</div>
            </div>

            <div className="map-middle">
              {/* Display the stalls assigned to the bottom row. */}
              <div className="stall-mini-grid">{stallsIn("bottom").map((s) => stallButton(s))}</div>

              {/* Show the stage and its location on the map. */}
              <div className="map-stage">♫ Abbey Stage</div>
              <p className="label">Makers' Lane</p>
            </div>

            <div className="map-right">
              {/* Display the first three stalls on the right side of the map. */}
              {rightStalls.slice(0, 3).map((s) => stallButton(s, "stall-food"))}

              {/* Show the accessible toilet facilities. */}
              <div className="map-icon map-icon-blue">WC</div>

              {/* Display the remaining stalls on the right side of the map. */}
              {rightStalls.slice(3).map((s) => stallButton(s, "stall-food"))}
            </div>
          </div>

          {/* Show the directions route if the visitor has requested it. */}
          {showRoute ? (
            <div className="route-card">

              <h3>Directions to {vendor.name}</h3>
              {/* Instructions for using the directions feature */}
              <p className="muted">
                Open turn-by-turn navigation using Google Maps.
              </p>
              {/* Button to open directions in Google Maps */}
              <iframe
                title="Paisley Abbey Directions"
                width="100%"
                height="300"
                style={{
                  border: 0,
                  borderRadius: "12px",
                  marginBottom: "1rem",
                }}
                loading="lazy"
                allowFullScreen
                src="https://www.google.com/maps?q=Paisley+Abbey&output=embed"
              />
              <button
                className="btn btn-primary"
                onClick={() =>
                  window.open(
                    "https://www.google.com/maps/search/?api=1&query=Paisley+Abbey",
                    "_blank",
                    "noopener,noreferrer"
                  )
                }
              >
                Open in Google Maps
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

          {/* Explain the symbols used on the market map. */}
          <div className="map-legend">
            <span>● Makers</span>
            <span>● Food &amp; drink</span>
            <span>♫ Attractions</span>
            <span>P Parking</span>
          </div>
        </div>
      </div>
    </>
  );
}
