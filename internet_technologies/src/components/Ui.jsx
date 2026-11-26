import { Link, NavLink } from "react-router-dom";
import { marketImage } from "../data.js";

/* ── Logo ─────────────────────────────────────────────────────────────────── */
export function Logo({ light = false }) {
  return (
    <Link to="/" className={`logo ${light ? "logo-light" : ""}`}>
      <span className="logo-star">✦</span>
      <span>
        <span className="logo-name">paisley</span>
        <span className="logo-sub">Christmas Market</span>
      </span>
    </Link>
  );
}

/* ── Navbar ───────────────────────────────────────────────────────────────── */
const NAV = [
  { to: "/", label: "Home" },
  { to: "/map", label: "Map" },
  { to: "/vendors", label: "Vendors" },
  { to: "/events", label: "Events" },
];

export function Navbar() {
  return (
    <header className="navbar">
      <Logo />
      <nav>
        {NAV.map(({ to, label }) => (
          <NavLink key={to} to={to} end={to === "/"} className="nav-link">
            {label}
          </NavLink>
        ))}
      </nav>
      <div className="row" style={{ gap: 8 }}>
        <Link to="/login" className="btn btn-light" style={{ fontSize: ".88rem" }}>Sign in</Link>
        <Link to="/my-visit" className="btn btn-primary">My visit ↗</Link>
      </div>
    </header>
  );
}

/* ── Footer ───────────────────────────────────────────────────────────────── */
export function Footer() {
  return (
    <footer className="footer">
      <div>
        <span className="footer-brand">paisley</span>
        <p style={{ opacity: .6, fontSize: ".85rem" }}>A season to come together.</p>
      </div>
      <div>
        <nav className="footer-links">
          {["Plan your visit", "Accessibility", "Contact"].map((t) => (
            <a key={t} href="#">{t}</a>
          ))}
          <Link to="/apply">Become a stallholder</Link>
          <Link to="/privacy">Privacy notice</Link>
        </nav>
        <p className="footer-copy">© 2026 Paisley Christmas Market · Prototype privacy notice available</p>
      </div>
    </footer>
  );
}

/* ── PageHeader ───────────────────────────────────────────────────────────── */
export function PageHeader({ title, subtitle }) {
  return (
    <div className="page-header">
      <h1>{title}</h1>
      {subtitle && <p className="muted">{subtitle}</p>}
    </div>
  );
}

/* ── SectionHeader ────────────────────────────────────────────────────────── */
export function SectionHeader({ title, linkTo, linkLabel }) {
  return (
    <div className="section-header">
      <h2>{title}</h2>
      {linkTo && (
        <Link to={linkTo} className="btn btn-light" style={{ fontSize: ".88rem" }}>
          {linkLabel} →
        </Link>
      )}
    </div>
  );
}

/* ── Pill ─────────────────────────────────────────────────────────────────── */
export function Pill({ active, onClick, children }) {
  return (
    <button className={`pill ${active ? "pill-active" : ""}`} onClick={onClick}>
      {children}
    </button>
  );
}

/* ── VendorCard ───────────────────────────────────────────────────────────── */
export function VendorCard({ vendor, saved, onToggleSave }) {
  return (
    <article className="card vendor-card">
      <div className="vendor-img">
        <img src={marketImage(vendor.image)} alt={vendor.name} />
        {onToggleSave && (
          <button
            className={`heart ${saved ? "saved" : ""}`}
            aria-label={saved ? "Remove vendor from favourites" : "Save vendor"}
            onClick={() => onToggleSave(vendor.id)}
          >
            {saved ? "♥" : "♡"}
          </button>
        )}
      </div>
      <div className="card-body">
        <span className="label">{vendor.category}</span>
        <h3><Link to={`/vendors/${vendor.id}`}>{vendor.name}</Link></h3>
        <p className="muted">{vendor.blurb}</p>
        <span className="meta">Stall {vendor.stall} · Locally made</span>
      </div>
    </article>
  );
}

