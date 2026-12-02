import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getCurrentUser, getFavourites, getVendor, getVendorFeedback, saveVendor, submitVendorFeedback } from "../.config/api.js";
import { IMG, marketImage } from "../data.js";

// The stall numbers displayed in the small stall map.
const STALL_ROW = ["A8", "A9", "A10", "A11", "A12"];

export default function VendorProfile() {
  // Get the vendor ID from the URL.
  const { id } = useParams();

  // Store the vendor details once they have been loaded.
  // null means that no vendor details have been loaded yet.
  const [vendor, setVendor] = useState(null);

  // Track whether the current vendor has been saved as a favourite.
  const [saved, setSaved] = useState(false);

  // Store any error messages that occur.
  const [error, setError] = useState("");

  // Track whether the vendor information is still loading.
  const [isLoading, setIsLoading] = useState(true);

  // Load the vendor information when the page opens or the URL ID changes.
  useEffect(() => {
    // This variable helps prevent state updates if the page is closed
    // or the vendor ID changes before the requests finish.
    let active = true;

    // Load the vendor details and the user's saved vendors.
    async function load() {
      try {
        // Get the details for the selected vendor.
        const details = await getVendor(id);

        // Check whether a user is currently signed in.
        const user = await getCurrentUser();

        // Only get favourites if a user is signed in.
        // Otherwise, use null.
        const favourites = user ? await getFavourites() : null;

        // Stop here if this effect is no longer active.
        if (!active) return;

        // Save the vendor details in state.
        setVendor(details);

        // Check whether this vendor is already in the user's favourites.
        // String() makes sure the IDs are compared as strings.
        setSaved(favourites ? favourites.vendors.some((v) => String(v.id) === id) : false);
      } catch (err) {
        // Only show the error if this page is still active.
        if (active) setError(err.message);
      } finally {
        // Stop the loading indicator when the requests finish.
        if (active) setIsLoading(false);
      }
    }

    // Run the function that loads the vendor information.
    load();

    // Cleanup function runs when the effect is no longer active.
    return () => { active = false; };
  }, [id]);

  // Add or remove the vendor from the user's saved favourites.
  async function toggleSaved() {
    try {
      // Send the vendor ID and the new saved status to the API.
      // !saved reverses the current true/false value.
      await saveVendor(vendor.id, !saved);

      // Update the saved status on the page.
      setSaved(!saved);

      // Clear any previous error message.
      setError("");
    } catch (err) {
      // Display an error if saving or removing the vendor fails.
      setError(err.message);
    }
  }

  // Show a loading message while the vendor details are being retrieved.
  if (isLoading) return <p className="muted" style={{ padding: "48px 0" }}>Loading maker profile...</p>;

  // If no vendor was found, show an error or a default message.
  if (!vendor) {
    return (
      <p style={{ padding: "48px 0" }}>
        {error || "Maker not found."} <Link to="/vendors" className="link">Back to all makers</Link>
      </p>
    );
  }

  return (
    <>
      {/* Link back to the page showing all vendors. */}
      <Link to="/vendors" className="back" style={{ display: "inline-block", margin: "24px 0 20px" }}>
        ‹ Back to all makers
      </Link>

      {/* Display the vendor's images in a gallery layout. */}
      <div className="gallery">
        <img src={marketImage(vendor.image)} alt={vendor.name} className="gallery-main" />
        <div className="gallery-right">
          <img src={marketImage(vendor.image)} alt="" />
          <img src={IMG.market} alt="" />
        </div>
      </div>

      {/* Display the vendor's category and a locally made label. */}
      <div style={{ marginBottom: 12, display: "flex", gap: 8 }}>
        <span className="badge">{vendor.category.toUpperCase()}</span>
        <span className="badge">LOCALLY MADE</span>
      </div>

      {/* Show the vendor's name and the button for saving them. */}
      <div className="row between" style={{ alignItems: "flex-start", marginBottom: 28 }}>
        <div>
          <h1 style={{ fontSize: "2.2rem", marginBottom: 6 }}>{vendor.name}</h1>
          <p className="muted">Beautiful things, made slowly.</p>
        </div>

        {/* The button text changes depending on whether the vendor is saved. */}
        <button className="btn btn-light" onClick={toggleSaved} style={{ flexShrink: 0 }}>
          {saved ? "♥ Saved" : "♡ Save vendor"}
        </button>
      </div>

      {/* Display an error message if one exists. */}
      {error && <p role="alert" className="muted" style={{ marginBottom: 12 }}>{error}</p>}

      <div className="profile-cols">
        {/* Main section containing the vendor's description and contact email. */}
        <section className="card panel">
          <h2 style={{ marginBottom: 14 }}>{vendor.name}</h2>
          <p className="muted" style={{ marginBottom: 16, lineHeight: 1.65 }}>{vendor.blurb}</p>

          {/* Only display the email link if the vendor has an email address. */}
          {vendor.email && <a className="link" href={`mailto:${vendor.email}`}>{vendor.email}</a>}
        </section>

        {/* Sidebar containing the stall location and additional links. */}
        <aside className="card panel">
          <h2 style={{ marginBottom: 14 }}>A little treasure at stall {vendor.stall}.</h2>
          <p className="muted" style={{ marginBottom: 8, fontSize: ".9rem" }}>Makers' Lane · Near the Abbey</p>
          <p style={{ marginBottom: 16, fontSize: ".9rem" }}>
            20 Nov – 24 Dec 2026<br />
            11am – 8pm daily · Fri &amp; Sat until 9pm
          </p>

          {/* Display the stall numbers and highlight the vendor's stall. */}
          <div className="stall-map-row">
            {STALL_ROW.map((stall) => (
              <div key={stall} className={`stall-map-cell ${stall === vendor.stall ? "active" : ""}`}>{stall}</div>
            ))}
          </div>

          <p className="muted" style={{ fontSize: ".8rem", marginBottom: 16 }}>
            {vendor.stall} · You'll find us here
          </p>

          {/* Link to the market map for directions. */}
          <Link to="/map" className="btn btn-primary" style={{ display: "block", textAlign: "center", marginBottom: 16 }}>
            Get directions ↗
          </Link>

          {/* Display the vendor's social media links, if available. */}
          <div style={{ display: "flex", gap: 20, flexWrap: "wrap", fontSize: ".88rem" }}>
            {/* social is an object such as { instagram: "https://..." } */}
            {Object.entries(vendor.social || {}).map(([name, url]) => (
              <a key={name} href={url} target="_blank" rel="noreferrer" className="meta" style={{ textTransform: "capitalize" }}>
                {name} ↗
              </a>
            ))}

            {/* Display the website link only if the vendor has one. */}
            {vendor.website && <a href={vendor.website} target="_blank" rel="noreferrer" className="meta">Website ↗</a>}
          </div>
        </aside>
      </div>

      {/* Display the feedback section underneath the vendor profile. */}
      <Feedback vendorId={vendor.id} />
    </>
  );
}

// Separate component responsible for displaying and submitting vendor feedback.
function Feedback({ vendorId }) {
  // Store the list of feedback entries retrieved from the API.
  const [reviews, setReviews] = useState([]);

  // Set the default rating to 5 out of 5.
  const [rating, setRating] = useState(5);

  // Store the feedback comment typed by the visitor.
  const [comment, setComment] = useState("");

  // Store a confirmation message after feedback is submitted.
  const [message, setMessage] = useState("");

  // Store any errors that occur when loading or submitting feedback.
  const [error, setError] = useState("");

  // Load feedback whenever the vendor ID changes.
  useEffect(() => {
    getVendorFeedback(vendorId).then(setReviews).catch((err) => setError(err.message));
  }, [vendorId]);

  // Handle the feedback form submission.
  async function handleSubmit(e) {
    // Prevent the browser from refreshing the page.
    e.preventDefault();

    // Clear previous error and success messages.
    setError("");
    setMessage("");

    try {
      // Send the rating and comment to the API for this vendor.
      await submitVendorFeedback(vendorId, { rating, comment });

      // Reload the feedback so the new review appears on the page.
      setReviews(await getVendorFeedback(vendorId));

      // Clear the comment box after successful submission.
      setComment("");

      // Display a confirmation message.
      setMessage("Thank you for sharing your feedback.");
    } catch (err) {
      // Display an error if the feedback could not be submitted.
      setError(err.message);
    }
  }

  return (
    <section className="card panel" style={{ margin: "32px 0 24px" }}>
      <h2 style={{ marginBottom: 12 }}>Visitor feedback</h2>

      {/* Show an error message if loading or submitting feedback fails. */}
      {error && <p role="alert" className="muted" style={{ marginBottom: 12 }}>{error}</p>}

      {/* Show a confirmation message after feedback is submitted. */}
      {message && <p role="status" className="muted" style={{ marginBottom: 12 }}>{message}</p>}

      {/* Form used by visitors to submit a rating and comment. */}
      <form onSubmit={handleSubmit} style={{ display: "grid", gap: 10, maxWidth: 560 }}>
        <label className="field">
          <span>Rating</span>

          {/* Let the visitor choose a rating from 1 to 5. */}
          <select className="input" value={rating} onChange={(e) => setRating(Number(e.target.value))}>
            {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} out of 5</option>)}
          </select>
        </label>

        <label className="field">
          <span>Your feedback</span>

          {/* Text area where the visitor can write their comment. */}
          <textarea className="input" rows="3" maxLength="2000" value={comment} onChange={(e) => setComment(e.target.value)} />
        </label>

        {/* Submit the rating and comment. */}
        <button className="btn btn-primary" type="submit" style={{ justifySelf: "start" }}>Send feedback</button>
      </form>

      {/* Display all feedback entries retrieved from the API. */}
      <div style={{ display: "grid", gap: 12, marginTop: 20 }}>
        {reviews.map((review) => (
          <article key={review.id} style={{ borderTop: "1px solid var(--border)", paddingTop: 12 }}>
            <strong>{review.name} · {review.rating}/5</strong>

            {/* Only show the comment if the visitor provided one. */}
            {review.comment && <p className="muted">{review.comment}</p>}
          </article>
        ))}

        {/* Display this message when there are no feedback entries. */}
        {reviews.length === 0 && <p className="muted">No feedback yet. Be the first to share yours.</p>}
      </div>
    </section>
  );
}