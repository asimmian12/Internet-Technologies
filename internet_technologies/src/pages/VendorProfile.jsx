import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getCurrentUser, getFavourites, getVendor, getVendorFeedback, saveVendor, submitVendorFeedback } from "../.config/api.js";
import { IMG, marketImage } from "../data.js";

export default function VendorProfile() {
  const { id } = useParams();
  const [vendor, setVendor] = useState(null);
  const [feedback, setFeedback] = useState([]);
  const [saved, setSaved] = useState(false);
  const [rating, setRating] = useState("5");
  const [comment, setComment] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let active = true;
    Promise.all([getVendor(id), getVendorFeedback(id)])
      .then(([details, reviews]) => {
        if (!active) return;
        setVendor(details);
        setFeedback(reviews);
      })
      .catch((requestError) => {
        if (active) setError(requestError.message);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => { active = false; };
  }, [id]);

  useEffect(() => {
    let active = true;
    getCurrentUser()
      .then((user) => user ? getFavourites() : null)
      .then((favourites) => {
        if (active && favourites) {
          setSaved(favourites.vendors.some((item) => String(item.id) === id));
        }
      })
      .catch((requestError) => {
        if (active) setError(requestError.message);
      });
    return () => { active = false; };
  }, [id]);

  async function toggleSaved() {
    try {
      await saveVendor(vendor.id, !saved);
      setSaved(!saved);
      setError("");
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  async function submitFeedback(event) {
    event.preventDefault();
    setError("");
    setNotice("");
    try {
      await submitVendorFeedback(vendor.id, { rating: Number(rating), comment });
      setFeedback(await getVendorFeedback(vendor.id));
      setComment("");
      setNotice("Thank you for sharing your feedback.");
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  if (isLoading) return <p className="muted" style={{ padding: "48px 0" }}>Loading maker profile...</p>;
  if (!vendor) return (
    <p style={{ padding: "48px 0" }}>
      {error || "Maker not found."} <Link to="/vendors" className="link">Back to all makers</Link>
    </p>
  );

  return (
    <>
      <Link to="/vendors" className="back" style={{ display: "inline-block", margin: "24px 0 20px" }}>
        ‹ Back to all makers
      </Link>

      {/* Gallery */}
      <div className="gallery">
        <img src={marketImage(vendor.image)} alt={vendor.name} className="gallery-main" />
        <div className="gallery-right">
          <img src={marketImage(vendor.image)} alt="" />
          <img src={IMG.market} alt="" />
        </div>
      </div>

      {/* Tags + headline */}
      <div style={{ marginBottom: 12, display: "flex", gap: 8 }}>
        <span className="badge">{vendor.category.toUpperCase()}</span>
        <span className="badge">LOCALLY MADE</span>
      </div>
      <div className="row between" style={{ alignItems: "flex-start", marginBottom: 28 }}>
        <div>
          <h1 style={{ fontSize: "2.2rem", marginBottom: 6 }}>{vendor.name}</h1>
          <p className="muted">Beautiful things, made slowly.</p>
        </div>
        <button
          className="btn btn-light"
          onClick={toggleSaved}
          style={{ flexShrink: 0 }}
        >
          {saved ? "♥ Saved" : "♡ Save vendor"}
        </button>
      </div>

      {/* Two-column info */}
      <div className="profile-cols">
        {/* About */}
        <section className="card panel">
          <h2 style={{ marginBottom: 14 }}>{vendor.name}</h2>
          <p className="muted" style={{ marginBottom: 16, lineHeight: 1.65 }}>
            {vendor.blurb}
          </p>
          {vendor.email && <a className="link" href={`mailto:${vendor.email}`}>{vendor.email}</a>}
        </section>

        {/* Stall info */}
        <aside className="card panel">
          <h2 style={{ marginBottom: 14 }}>A little treasure at stall {vendor.stall}.</h2>
          <p className="muted" style={{ marginBottom: 8, fontSize: ".9rem" }}>Makers' Lane · Near the Abbey</p>
          <p style={{ marginBottom: 16, fontSize: ".9rem" }}>
            20 Nov – 24 Dec 2026<br />
            11am – 8pm daily · Fri &amp; Sat until 9pm
          </p>

          {/* Mini stall map */}
          <div className="stall-map-row">
            {["A8","A9","A10","A11","A12"].map((s) => (
              <div key={s} className={`stall-map-cell ${s === vendor.stall ? "active" : ""}`}>{s}</div>
            ))}
          </div>
          <p className="muted" style={{ fontSize: ".8rem", marginBottom: 16 }}>
            {vendor.stall} · You'll find us here
          </p>

          <Link to="/map" className="btn btn-primary" style={{ display: "block", textAlign: "center", marginBottom: 16 }}>
            Get directions ↗
          </Link>
          <div style={{ display: "flex", gap: 20, fontSize: ".88rem", marginBottom: 10 }}>
            {vendor.social && <a href={vendor.social} target="_blank" rel="noreferrer" className="meta">Social ↗</a>}
            {vendor.website && <a href={vendor.website} target="_blank" rel="noreferrer" className="meta">Website ↗</a>}
          </div>
        </aside>
      </div>

      {/* Product grid */}
      <h2 style={{ margin: "32px 0 20px" }}>A few of our favourite things.</h2>
      <div className="grid-3" style={{ marginBottom: 32 }}>
        {(vendor.products || []).map((p) => (
          <div key={p.id} className="card" style={{ padding: 0 }}>
            <img
              src={marketImage(p.image)}
              alt={p.name}
              style={{ height: 170, width: "100%", borderRadius: "16px 16px 0 0" }}
            />
            <div style={{ padding: "14px 16px" }}>
              <p style={{ fontWeight: 600, marginBottom: 4 }}>{p.name}</p>
              <p className="muted" style={{ fontSize: ".9rem" }}>{p.description}</p>
              {p.price !== null && <p className="muted" style={{ fontSize: ".9rem" }}>£{p.price}</p>}
            </div>
          </div>
        ))}
      </div>

      <section className="card panel" style={{ marginBottom: 24 }}>
        <h2 style={{ marginBottom: 12 }}>Visitor feedback</h2>
        {error && <p role="alert" className="muted" style={{ marginBottom: 12 }}>{error}</p>}
        {notice && <p role="status" className="muted" style={{ marginBottom: 12 }}>{notice}</p>}
        <form onSubmit={submitFeedback} style={{ display: "grid", gap: 10, maxWidth: 560 }}>
          <label className="field">
            <span>Rating</span>
            <select className="input" value={rating} onChange={(event) => setRating(event.target.value)}>
              {[5, 4, 3, 2, 1].map((value) => <option key={value} value={value}>{value} out of 5</option>)}
            </select>
          </label>
          <label className="field">
            <span>Your feedback</span>
            <textarea className="input" rows="3" maxLength="2000" value={comment} onChange={(event) => setComment(event.target.value)} />
          </label>
          <button className="btn btn-primary" type="submit" style={{ justifySelf: "start" }}>Send feedback</button>
        </form>
        <div style={{ display: "grid", gap: 12, marginTop: 20 }}>
          {feedback.map((item) => (
            <article key={item.id} style={{ borderTop: "1px solid var(--border)", paddingTop: 12 }}>
              <strong>{item.name} · {item.rating}/5</strong>
              {item.comment && <p className="muted">{item.comment}</p>}
            </article>
          ))}
          {feedback.length === 0 && <p className="muted">No feedback yet. Be the first to share yours.</p>}
        </div>
      </section>
    </>
  );
}
