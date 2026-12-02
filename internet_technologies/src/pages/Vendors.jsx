import { useEffect, useState } from "react";
import { getCurrentUser, getFavourites, getVendors, saveVendor } from "../.config/api.js";
import { categories } from "../data.js";
import { PageHeader, Pill, VendorCard } from "../components/Ui.jsx";

// Text used to show all vendors without filtering by category.
const ALL = "All vendors";

// Create a list containing the all-vendors option and every available category.
const FILTERS = [ALL, ...categories];

export default function Vendors() {
  // Store the list of vendors retrieved from the API.
  const [vendors, setVendors] = useState([]);

  // Store the text entered into the search box.
  const [search, setSearch] = useState("");

  // Store the currently selected category.
  // By default, all vendors are displayed.
  const [category, setCategory] = useState(ALL);

  // Track whether a user is signed in.
  const [signedIn, setSignedIn] = useState(false);

  // Store the IDs of vendors saved by the signed-in user.
  const [savedIds, setSavedIds] = useState([]);

  // Store any error messages returned by the API.
  const [error, setError] = useState("");

  // Reload the list when the search or category changes.
  useEffect(() => {
    // This variable helps ignore old responses if the user keeps typing
    // or changes the selected category before a request finishes.
    let active = true;

    // Retrieve vendors using the current search and category.
    async function loadVendors() {
      try {
        // Send the search text and selected category to the API.
        const list = await getVendors({ search, category });

        // Stop if this request is no longer the active one.
        if (!active) return;

        // Update the list of vendors displayed on the page.
        setVendors(list);

        // Clear any previous error message.
        setError("");
      } catch (err) {
        // Only show the error if this request is still active.
        if (active) setError(err.message);
      }
    }

    // Run the function to retrieve the vendors.
    loadVendors();

    // Cleanup function runs when the search or category changes.
    return () => { active = false; };
  }, [search, category]);

  // If someone is signed in, load the vendors they have saved.
  useEffect(() => {
    // Retrieve the current user's saved vendors.
    async function loadSaved() {
      try {
        // Check whether someone is currently signed in.
        const user = await getCurrentUser();

        // Stop if there is no signed-in user.
        if (!user) return;

        // Retrieve the user's saved vendors.
        const data = await getFavourites();

        // Update the page to show that the user is signed in.
        setSignedIn(true);

        // Extract the IDs from the saved vendor objects.
        setSavedIds(data.vendors.map((v) => v.id));
      } catch (err) {
        // Display an error if the user's favourites cannot be loaded.
        setError(err.message);
      }
    }

    // Run the function when the component first loads.
    loadSaved();
  }, []);

  // Add or remove a vendor from the user's saved list.
  async function toggleSave(id) {
    // Check whether this vendor ID is already in the saved list.
    const isSaved = savedIds.includes(id);

    try {
      // Tell the API to save or remove the vendor.
      await saveVendor(id, !isSaved);

      // Update the saved IDs displayed on the page.
      // If already saved, remove the ID using filter().
      // Otherwise, add the ID using the spread operator.
      setSavedIds(isSaved ? savedIds.filter((x) => x !== id) : [...savedIds, id]);
    } catch (err) {
      // Display an error if saving or removing the vendor fails.
      setError(err.message);
    }
  }

  return (
    <>
      {/* Display the page title and introduction. */}
      <PageHeader title="Meet the makers" subtitle="Browse every stall at the market." />

      {/* Search box used to find vendors by name or other supported details. */}
      <input
        className="input"
        type="search"
        placeholder="Search makers"
        value={search}
        // Update the search state whenever the user types.
        onChange={(e) => setSearch(e.target.value)}
        style={{ marginBottom: 16 }}
      />

      {/* Display a button for each available category filter. */}
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 24 }}>
        {FILTERS.map((name) => (
          <Pill
            key={name}
            // Highlight the category that is currently selected.
            active={category === name}
            // Update the selected category when a button is clicked.
            onClick={() => setCategory(name)}
          >
            {name}
          </Pill>
        ))}
      </div>

      {/* Display an error message if something goes wrong. */}
      {error && <p role="alert" className="muted">{error}</p>}

      {/* Display the matching vendors using the reusable VendorCard component. */}
      <div className="grid-3">
        {vendors.map((vendor) => (
          <VendorCard
            key={vendor.id}
            vendor={vendor}
            // Check whether this vendor is already saved.
            saved={savedIds.includes(vendor.id)}
            // Only allow saving if a user is signed in.
            onToggleSave={signedIn ? toggleSave : undefined}
          />
        ))}
      </div>

      {/* Show this message if no vendors match and there is no error. */}
      {vendors.length === 0 && !error && <p className="muted">No makers match your search.</p>}
    </>
  );
}