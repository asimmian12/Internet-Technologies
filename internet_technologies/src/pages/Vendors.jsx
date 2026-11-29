import { useEffect, useState } from "react";
import { getCurrentUser, getFavourites, getVendors, saveVendor } from "../.config/api.js";
import { categories } from "../data.js";
import { PageHeader, Pill, VendorCard } from "../components/Ui.jsx";

const ALL = "All vendors";
const FILTERS = [ALL, ...categories];

export default function Vendors() {
  const [vendors, setVendors] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState(ALL);
  const [signedIn, setSignedIn] = useState(false);
  const [savedIds, setSavedIds] = useState([]);
  const [error, setError] = useState("");

  // Reload the list when the search or category changes
  useEffect(() => {
    let active = true; // ignores old responses if the user keeps typing

    async function loadVendors() {
      try {
        const list = await getVendors({ search, category });
        if (!active) return;
        setVendors(list);
        setError("");
      } catch (err) {
        if (active) setError(err.message);
      }
    }

    loadVendors();
    return () => { active = false; };
  }, [search, category]);

  // If someone is signed in, load the vendors they have saved
  useEffect(() => {
    async function loadSaved() {
      try {
        const user = await getCurrentUser();
        if (!user) return;
        const data = await getFavourites();
        setSignedIn(true);
        setSavedIds(data.vendors.map((v) => v.id));
      } catch (err) {
        setError(err.message);
      }
    }

    loadSaved();
  }, []);

  async function toggleSave(id) {
    const isSaved = savedIds.includes(id);
    try {
      await saveVendor(id, !isSaved);
      setSavedIds(isSaved ? savedIds.filter((x) => x !== id) : [...savedIds, id]);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <>
      <PageHeader title="Meet the makers" subtitle="Browse every stall at the market." />

      <input
        className="input"
        type="search"
        placeholder="Search makers"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        style={{ marginBottom: 16 }}
      />

      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 24 }}>
        {FILTERS.map((name) => (
          <Pill key={name} active={category === name} onClick={() => setCategory(name)}>
            {name}
          </Pill>
        ))}
      </div>

      {error && <p role="alert" className="muted">{error}</p>}

      <div className="grid-3">
        {vendors.map((vendor) => (
          <VendorCard
            key={vendor.id}
            vendor={vendor}
            saved={savedIds.includes(vendor.id)}
            onToggleSave={signedIn ? toggleSave : undefined}
          />
        ))}
      </div>

      {vendors.length === 0 && !error && <p className="muted">No makers match your search.</p>}
    </>
  );
}