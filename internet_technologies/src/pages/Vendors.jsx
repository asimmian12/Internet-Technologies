import { useEffect, useState } from "react";
import { PageHeader, Pill, VendorCard } from "../components/Ui.jsx";
import { categories } from "../data.js";
import { getCurrentUser, getFavourites, getVendors, saveVendor } from "../.config/api.js";

const ALL = "All vendors";

export default function Vendors() {
  const [category, setCategory] = useState(ALL);
  const [search, setSearch]     = useState("");
  const [vendors, setVendors]   = useState([]);
  const [saved, setSaved]       = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError]       = useState("");
  const [shown, setShown]       = useState(6);

  useEffect(() => {
    let active = true;
    getVendors({ search, category })
      .then((items) => {
        if (active) {
          setVendors(items);
          setError("");
        }
      })
      .catch((requestError) => {
        if (active) setError(requestError.message);
      })
      .finally(() => { if (active) setIsLoading(false); });

    return () => { active = false; };
  }, [search, category]);

  useEffect(() => {
    let active = true;
    getCurrentUser()
      .then((user) => user ? getFavourites() : { vendors: [] })
      .then((favourites) => {
        if (active) setSaved(favourites.vendors.map((vendor) => vendor.id));
      })
      .catch((requestError) => {
        if (active) setError(requestError.message);
      });
    return () => { active = false; };
  }, []);

  async function toggleSave(id) {
    const shouldSave = !saved.includes(id);
    try {
      await saveVendor(id, shouldSave);
      setSaved((items) => shouldSave ? [...items, id] : items.filter((item) => item !== id));
      setError("");
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  const countLabel =
    category === ALL
      ? `${vendors.length} independent makers`
      : `${vendors.length} ${category.toLowerCase()} makers`;

  return (
    <>
      <PageHeader
        title="Small businesses. Big Christmas energy."
        subtitle="Find thoughtful gifts, irresistible treats and the people who make them."
      />

      {/* Search + filter bar */}
      <div style={{ display: "flex", gap: 12, marginBottom: 16 }}>
        <input
          className="input"
          style={{ flex: 1, margin: 0 }}
          placeholder="Search vendors, products or a little inspiration..."
          value={search}
          onChange={(e) => { setSearch(e.target.value); setShown(6); }}
        />
        <button className="btn btn-light" style={{ whiteSpace: "nowrap" }}>Filters ☰</button>
      </div>

      {/* Category pills */}
      <div className="row wrap" style={{ marginBottom: 24, gap: 8 }}>
        {[ALL, ...categories].map((c) => (
          <Pill key={c} active={category === c} onClick={() => setCategory(c)}>{c}</Pill>
        ))}
      </div>

      {/* Count + sort */}
      <div className="row between" style={{ marginBottom: 20 }}>
        <strong style={{ fontSize: ".95rem" }}>{countLabel}</strong>
        <span className="muted" style={{ fontSize: ".88rem", cursor: "pointer" }}>Sort by: Recommended ∨</span>
      </div>

      {/* Grid */}
      {error && <p role="alert" className="muted" style={{ marginBottom: 16 }}>{error}</p>}
      {isLoading && <p className="muted">Loading makers...</p>}
      <div className="grid-3" style={{ marginBottom: 32 }}>
        {!isLoading && vendors.slice(0, shown).map((v) => (
          <VendorCard key={v.id} vendor={v} saved={saved.includes(v.id)} onToggleSave={toggleSave} />
        ))}
      </div>

      {!isLoading && vendors.length === 0 && !error && (
        <p className="muted" style={{ textAlign: "center", padding: "24px 0" }}>
          No makers found. Try a different search or category.
        </p>
      )}

      {/* Load more */}
      {shown < vendors.length && (
        <div style={{ textAlign: "center", marginBottom: 24 }}>
          <button className="btn btn-light" onClick={() => setShown((n) => n + 6)}>
            Load more makers ↓
          </button>
        </div>
      )}

      <p className="muted" style={{ textAlign: "center", fontSize: ".85rem", marginTop: 8 }}>
        {shown >= vendors.length
          ? `You've seen all ${vendors.length} lovely local businesses.`
          : `You've seen ${Math.min(shown, vendors.length)} of ${vendors.length} lovely local businesses.`}
      </p>
    </>
  );
}
