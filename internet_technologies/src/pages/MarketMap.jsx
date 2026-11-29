import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { PageHeader, Pill } from "../components/Ui.jsx";
import { stalls, essentials, marketImage } from "../data.js";
import { getVendors, recordDirectionRequest } from "../.config/api.js";

const FILTERS = ["All", "Food & drink", "Gifts & home", "Craft & design"];

export default function MarketMap() {
  const [vendors, setVendors] = useState([]);
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState("A12");
  const [showRoute, setShowRoute] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    getVendors()
      .then(setVendors)
      .catch((err) => setError(err.message));
  }, []);

  const vendor = vendors.find((v) => v.stall === selected);

  const visibleVendors = vendors.filter((v) => {
    const text = `${v.name} ${v.category} ${v.stall || ""}`.toLowerCase();
    return (filter === "All" || v.category === filter) && text.includes(search.toLowerCase());
  });

  const stallsIn = (row) => stalls.filter((s) => s.row === row);
  const rightStalls = stallsIn("right");

  function selectStall(id) {
    setSelected(id);
    setShowRoute(false);
  }

  async function showDirections() {
    try {
      await recordDirectionRequest(vendor.id);
      setShowRoute(true);
      setError("");
    } catch (err) {
      setError(err.message);
    }
  }

  // One stall button, reused for every row on the map
  function stallButton(stall, extraClass = "") {
    const active = selected === stall.id ? "stall-active" : "";
    return (
      <button key={stall.id} className={`stall ${extraClass} ${active}`} onClick={() => selectStall(stall.id)}>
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
        <aside className="map-sidebar">
          <input
            className="input"
            placeholder="Search stalls or places"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {error && <p role="alert" className="muted">{error}</p>}

          <div>
            <span className="label map-label">Show on map</span>
            <div className="row wrap">
              {FILTERS.map((f) => (
                <Pill key={f} active={filter === f} onClick={() => setFilter(f)}>{f}</Pill>
              ))}
            </div>
          </div>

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

          {vendor && (
            <div className="card panel selected-vendor">
              <div className="row">
                <div className="vendor-thumb">
                  <img src={marketImage(vendor.image)} alt={vendor.name} />
                </div>
                <div>
                  <strong>{vendor.name}</strong>
                  <small className="muted">Stall {vendor.stall} · {vendor.category}</small>
                </div>
              </div>
              <p className="muted">{vendor.blurb.charAt(0).toUpperCase() + vendor.blurb.slice(1)}.</p>
              <Link to={`/vendors/${vendor.id}`} className="btn btn-primary">View vendor →</Link>
            </div>
          )}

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

        <div className="map-canvas">
          <div className="map-note">↗ Step-free routes throughout the market</div>

          <div className="map-abbey">
            <div>PAISLEY ABBEY</div>
            <small>Historic heart of Paisley</small>
          </div>

          <div className="top-row">
            {vendor && <div className="stall-tooltip">{selected} · {vendor.name}</div>}
            <div className="stall-mini-grid">{stallsIn("top").map((s) => stallButton(s))}</div>
          </div>

          <p className="label map-street">Abbey Close</p>

          <div className="map-bottom">
            <div className="map-left">
              <div className="map-icon map-icon-green" title="Information">i</div>
              <div className="map-icon map-icon-green" title="Parking">P</div>
            </div>

            <div className="map-middle">
              <div className="stall-mini-grid">{stallsIn("bottom").map((s) => stallButton(s))}</div>
              <div className="map-stage">♫ Abbey Stage</div>
              <p className="label">Makers' Lane</p>
            </div>

            <div className="map-right">
              {rightStalls.slice(0, 3).map((s) => stallButton(s, "stall-food"))}
              <div className="map-icon map-icon-blue">WC</div>
              {rightStalls.slice(3).map((s) => stallButton(s, "stall-food"))}
            </div>
          </div>

          {showRoute ? (
            <div className="route-card">
              <h3>6 min walk · 420 m</h3>
              <p className="muted">
                Main gate → Abbey Close → Makers' Lane<br />
                Step-free route to {vendor.name}, stall {selected}
              </p>
              <button className="btn btn-light" onClick={() => setShowRoute(false)}>Hide route</button>
            </div>
          ) : (
            <button className="btn btn-light" onClick={showDirections} disabled={!vendor}>
              Show route to {selected}
            </button>
          )}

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