import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { PageHeader, Pill } from "../components/Ui.jsx";
import { stalls, essentials, marketImage } from "../data.js";
import { getVendors, recordDirectionRequest } from "../.config/api.js";

const FILTERS = ["All", "Food & drink", "Gifts & home", "Craft & design"];

export default function MarketMap() {
  const [filter,    setFilter]    = useState("All");
  const [selected,  setSelected]  = useState("A12");
  const [showRoute, setShowRoute] = useState(false);
  const [vendors, setVendors] = useState([]);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    getVendors()
      .then(setVendors)
      .catch((requestError) => setError(requestError.message));
  }, []);

  const vendor = vendors.find((item) => item.stall === selected);
  const visibleVendors = vendors.filter((item) => {
    const matchesCategory = filter === "All" || item.category === filter;
    const matchesSearch = `${item.name} ${item.category} ${item.stall || ""}`
      .toLowerCase()
      .includes(search.toLowerCase());
    return matchesCategory && matchesSearch;
  });
  const topRow = stalls.filter((s) => s.row === "top");
  const botRow = stalls.filter((s) => s.row === "bottom");
  const rgtRow = stalls.filter((s) => s.row === "right");

  function selectStall(id) {
    setSelected(id);
    setShowRoute(false);
  }

  async function showDirections() {
    if (!vendor) return;
    try {
      await recordDirectionRequest(vendor.id);
      setShowRoute(true);
      setError("");
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  return (
    <>
      <PageHeader
        title={showRoute ? "A little closer to your next discovery." : "Find your way to the festive."}
        subtitle="Explore every little corner of the market. Your next discovery is just a stroll away."
      />

      <div className="map-layout">
        {/* ── Sidebar ── */}
        <aside className="map-sidebar">
          <input className="input" placeholder="Search stalls or places" value={search} onChange={(event) => setSearch(event.target.value)} />
          {error && <p role="alert" className="muted">{error}</p>}

          <div>
            <span className="label" style={{ marginBottom: 10, display: "block" }}>Show on map</span>
            <div className="row wrap" style={{ gap: 8 }}>
              {FILTERS.map((f) => (
                <Pill key={f} active={filter === f} onClick={() => setFilter(f)}>{f}</Pill>
              ))}
            </div>
          </div>

          <div>
            <span className="label" style={{ marginBottom: 10, display: "block" }}>Market essentials</span>
            <div style={{ display: "grid", gap: 12 }}>
              {essentials.map((e) => (
                <div key={e.title} className="row">
                  <div className="icon-box">{e.icon}</div>
                  <div>
                    <strong style={{ display: "block", fontSize: ".9rem" }}>{e.title}</strong>
                    <small className="muted">{e.note}</small>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Selected vendor card */}
          {vendor && (
            <div className="card panel" style={{ gap: 12, display: "grid" }}>
              <div className="row">
                <div style={{ width: 60, height: 60, borderRadius: 10, overflow: "hidden", flexShrink: 0 }}>
                  <img src={marketImage(vendor.image)} alt={vendor.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                </div>
                <div>
                  <strong style={{ display: "block" }}>{vendor.name}</strong>
                  <small className="muted">Stall {vendor.stall} · {vendor.category}</small>
                </div>
              </div>
              <p className="muted" style={{ fontSize: ".85rem" }}>
                {vendor.blurb.charAt(0).toUpperCase() + vendor.blurb.slice(1)}.
              </p>
              <Link to={`/vendors/${vendor.id}`} className="btn btn-primary" style={{ display: "block", textAlign: "center" }}>
                View vendor →
              </Link>
            </div>
          )}

          <div>
            <span className="label" style={{ marginBottom: 8, display: "block" }}>Makers on the map</span>
            {visibleVendors.length
              ? visibleVendors.map((item) => (
                <button key={item.id} className="side-link" style={{ width: "100%", border: 0, background: "transparent", textAlign: "left" }} onClick={() => item.stall && selectStall(item.stall)}>
                  {item.name} · {item.stall || "Stall to be confirmed"}
                </button>
              ))
              : <p className="muted">No matching stalls.</p>}
          </div>
        </aside>

        {/* ── Map canvas ── */}
        <div className="map-canvas" style={{ padding: 24, display: "grid", gap: 16, alignContent: "start" }}>
          {/* Access tooltip */}
          <div style={{
            background: "#fff", borderRadius: 12, padding: "10px 18px",
            fontSize: ".83rem", fontWeight: 600, display: "inline-flex", alignItems: "center", gap: 8,
            alignSelf: "start", width: "fit-content",
          }}>
            ↗ Step-free routes throughout the market
          </div>

          {/* Abbey */}
          <div className="map-abbey">
            <div>PAISLEY ABBEY</div>
            <small>Historic heart of Paisley</small>
          </div>

          {/* Top stall row + tooltip */}
          <div style={{ position: "relative" }}>
            {selected && vendor && (
              <div style={{
                position: "absolute", top: -40, left: "50%", transform: "translateX(-50%)",
                background: "#fff", borderRadius: 10, padding: "7px 14px", fontSize: ".8rem",
                fontWeight: 700, whiteSpace: "nowrap", boxShadow: "0 2px 12px rgba(0,0,0,.1)",
                zIndex: 2,
              }}>
                {selected} · {vendor?.name}
              </div>
            )}
            <div className="stall-mini-grid">
              {topRow.map((s) => (
                <button
                  key={s.id}
                  className={`stall ${selected === s.id ? "stall-active" : ""}`}
                  onClick={() => selectStall(s.id)}
                >
                  {s.id}
                </button>
              ))}
            </div>
          </div>

          {/* Abbey Close label + bottom rows */}
          <p className="label" style={{ textAlign: "center" }}>Abbey Close</p>

          <div style={{ display: "flex", gap: 16, alignItems: "flex-start" }}>
            {/* Left col: info icon + parking icon */}
            <div style={{ display: "grid", gap: 12 }}>
              <div className="map-icon map-icon-green" title="Information">i</div>
              <div className="map-icon map-icon-green" title="Parking" style={{ marginTop: 40 }}>P</div>
            </div>

            {/* Middle: bottom stall row + stage */}
            <div style={{ flex: 1, display: "grid", gap: 10 }}>
              <div className="stall-mini-grid">
                {botRow.map((s) => (
                  <button
                    key={s.id}
                    className={`stall ${selected === s.id ? "stall-active" : ""}`}
                    onClick={() => selectStall(s.id)}
                  >
                    {s.id}
                  </button>
                ))}
              </div>
              <div className="map-stage">♫ Abbey Stage</div>
              <p className="label">Makers' Lane</p>
            </div>

            {/* Right: food stalls + WC */}
            <div style={{ display: "grid", gap: 8 }}>
              {rgtRow.slice(0, 3).map((s) => (
                <button
                  key={s.id}
                  className={`stall stall-food ${selected === s.id ? "stall-active" : ""}`}
                  onClick={() => selectStall(s.id)}
                >
                  {s.id}
                </button>
              ))}
              <div className="map-icon map-icon-blue">WC</div>
              {rgtRow.slice(3).map((s) => (
                <button
                  key={s.id}
                  className={`stall stall-food ${selected === s.id ? "stall-active" : ""}`}
                  onClick={() => selectStall(s.id)}
                >
                  {s.id}
                </button>
              ))}
            </div>
          </div>

          {/* Route card or trigger */}
          {showRoute ? (
            <div className="route-card">
              <h3>6 min walk · 420 m</h3>
              <p className="muted" style={{ fontSize: ".87rem", marginBottom: 10 }}>
                Main gate → Abbey Close → Makers' Lane<br />
                Step-free route to {vendor?.name}, stall {selected}
              </p>
              <button className="btn btn-light" onClick={() => setShowRoute(false)} style={{ fontSize: ".82rem", padding: "7px 16px" }}>
                Hide route
              </button>
            </div>
          ) : (
            <button className="btn btn-light" style={{ width: "fit-content" }} onClick={showDirections} disabled={!vendor}>
              Show route to {selected}
            </button>
          )}

          {/* Legend */}
          <div style={{
            background: "#fff", borderRadius: 12, padding: "10px 18px",
            fontSize: ".8rem", display: "flex", gap: 20, flexWrap: "wrap",
          }}>
            <span>● Makers</span>
            <span>● Food &amp; drink</span>
            <span>♫ Attractions</span>
            <span>P Parking</span>
          </div>

          {/* Zoom controls */}
          <div style={{
            position: "absolute", bottom: 24, right: 24,
            background: "#fff", borderRadius: 12, border: "1px solid var(--border)",
            display: "grid",
          }}>
            <button style={{ padding: "10px 14px", border: 0, background: "none", cursor: "pointer", fontSize: "1.2rem", borderBottom: "1px solid var(--border)" }}>+</button>
            <button style={{ padding: "10px 14px", border: 0, background: "none", cursor: "pointer", fontSize: "1.2rem" }}>−</button>
          </div>
        </div>
      </div>
    </>
  );
}
