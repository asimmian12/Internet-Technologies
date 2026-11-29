import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getCurrentUser, getFavourites, getVendor, getVendorFeedback, saveVendor, submitVendorFeedback } from "../.config/api.js";
import { IMG, marketImage } from "../data.js";

const STALL_ROW = ["A8", "A9", "A10", "A11", "A12"];

export default function VendorProfile() {
  const { id } = useParams();
  const [vendor, setVendor] = useState(null);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const details = await getVendor(id);
        const user = await getCurrentUser();
        const favourites = user ? await getFavourites() : null;
        if (!active) return;
        setVendor(details);
        setSaved(favourites ? favourites.vendors.some((v) => String(v.id) === id) : false);
      } catch (err) {
        if (active) setError(err.message);
      } finally {
        if (active) setIsLoading(false);
      }
    }

    load();
    return () => { active = false; };
  }, [id]);

  async function toggleSaved() {
    try {
      await saveVendor(vendor.id, !saved);
      setSaved(!saved);
      setError("");
    } catch (err) {
      setError(err.message);
    }
  }

  if (isLoading) return <p className="muted" style={{ padding: "48px 0" }}>Loading maker profile...</p>;

  if (!vendor) {
    return (
      <p style={{ padding: "48px 0" }}>
        {error || "Maker not found."} <Link to="/vendors" className="link">Back to all makers</Link>
      </p>
    );
  }

  return (
    <>
      <Link to="/vendors" className="back" style={{ display: "inline-block", margin: "24px 0 20px" }}>
        ‹ Back to all makers
      </Link>

      <div className="gallery">
        <img src={marketImage(vendor.image)} alt={vendor.name} className="gallery-main" />
        <div className="gallery-right">
          <img src={marketImage(vendor.image)} alt="" />
          <img src={IMG.market} alt="" />
        </div>
      </div>

      <div style={{ marginBottom: 12, display: "flex", gap: 8 }}>
        <span className="badge">{vendor.category.toUpperCase()}</span>
        <span className="badge">LOCALLY MADE</span>
      </div>

      <div className="row between" style={{ alignItems: "flex-start", marginBottom: 28 }}>
        <div>
          <h1 style={{ fontSize: "2.2rem", marginBottom: 6 }}>{vendor.name}</h1>
          <p className="muted">Beautiful things, made slowly.</p>
        </div>
        <button className="btn btn-light" onClick={toggleSaved} style={{ flexShrink: 0 }}>
          {saved ? "♥ Saved" : "♡ Save vendor"}
        </button>
      </div>

      {error && <p role="alert" className="muted" style={{ marginBottom: 12 }}>{error}</p>}

      <div className="profile-cols">
        <section className="card panel">
          <h2 style={{ marginBottom: 14 }}>{vendor.name}</h2>
          <p className="muted" style={{ marginBottom: 16, lineHeight: 1.65 }}>{vendor.blurb}</p>
          {vendor.email && <a className="link" href={`mailto:${vendor.email}`}>{vendor.email}</a>}
        </section>

        <aside className="card panel">
          <h2 style={{ marginBottom: 14 }}>A little treasure at stall {vendor.stall}.</h2>
          <p className="muted" style={{ marginBottom: 8, fontSize: ".9rem" }}>Makers' Lane · Near the Abbey</p>
          <p style={{ marginBottom: 16, fontSize: ".9rem" }}>
            20 Nov – 24 Dec 2026<br />
            11am – 8pm daily · Fri &amp; Sat until 9pm
          </p>

          <div className="stall-map-row">
            {STALL_ROW.map((stall) => (
              <div key={stall} className={`stall-map-cell ${stall === vendor.stall ? "active" : ""}`}>{stall}</div>
            ))}
          </div>
          <p className="muted" style={{ fontSize: ".8rem", marginBottom: 16 }}>
            {vendor.stall} · You'll find us here
          </p>

          <Link to="/map" className="btn btn-primary" style={{ display: "block", textAlign: "center", marginBottom: 16 }}>
            Get directions ↗
          </Link>
          <div style={{ display: "flex", gap: 20, flexWrap: "wrap", fontSize: ".88rem" }}>
            {/* social is an object such as { instagram: "https://..." } */}
            {Object.entries(vendor.social || {}).map(([name, url]) => (
              <a key={name} href={url} target="_blank" rel="noreferrer" className="meta" style={{ textTransform: "capitalize" }}>
                {name} ↗
              </a>
            ))}
            {vendor.website && <a href={vendor.website} target="_blank" rel="noreferrer" className="meta">Website ↗</a>}
          </div>
        </aside>
      </div>

      <Feedback vendorId={vendor.id} />
    </>
  );
}

function Feedback({ vendorId }) {
  const [reviews, setReviews] = useState([]);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    getVendorFeedback(vendorId).then(setReviews).catch((err) => setError(err.message));
  }, [vendorId]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setMessage("");
    try {
      await submitVendorFeedback(vendorId, { rating, comment });
      setReviews(await getVendorFeedback(vendorId));
      setComment("");
      setMessage("Thank you for sharing your feedback.");
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <section className="card panel" style={{ margin: "32px 0 24px" }}>
      <h2 style={{ marginBottom: 12 }}>Visitor feedback</h2>
      {error && <p role="alert" className="muted" style={{ marginBottom: 12 }}>{error}</p>}
      {message && <p role="status" className="muted" style={{ marginBottom: 12 }}>{message}</p>}

      <form onSubmit={handleSubmit} style={{ display: "grid", gap: 10, maxWidth: 560 }}>
        <label className="field">
          <span>Rating</span>
          <select className="input" value={rating} onChange={(e) => setRating(Number(e.target.value))}>
            {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} out of 5</option>)}
          </select>
        </label>
        <label className="field">
          <span>Your feedback</span>
          <textarea className="input" rows="3" maxLength="2000" value={comment} onChange={(e) => setComment(e.target.value)} />
        </label>
        <button className="btn btn-primary" type="submit" style={{ justifySelf: "start" }}>Send feedback</button>
      </form>

      <div style={{ display: "grid", gap: 12, marginTop: 20 }}>
        {reviews.map((review) => (
          <article key={review.id} style={{ borderTop: "1px solid var(--border)", paddingTop: 12 }}>
            <strong>{review.name} · {review.rating}/5</strong>
            {review.comment && <p className="muted">{review.comment}</p>}
          </article>
        ))}
        {reviews.length === 0 && <p className="muted">No feedback yet. Be the first to share yours.</p>}
      </div>
    </section>
  );
}