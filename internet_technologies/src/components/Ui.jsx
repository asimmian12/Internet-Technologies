import { Link, NavLink } from "react-router-dom";
import { marketImage } from "../data.js";

const NAV_LINKS = [
  { to: "/", label: "Home" },
  { to: "/map", label: "Map" },
  { to: "/vendors", label: "Vendors" },
  { to: "/events", label: "Events" },
];

export function Logo({ light = false }) {
  return (
    <Link to="/" className={light ? "logo logo-light" : "logo"}>
      <span className="logo-star">✦</span>
      <span>
        <span className="logo-name">paisley</span>
        <span className="logo-sub">Christmas Market</span>
      </span>
    </Link>
  );
}

export function Navbar() {
  return (
    <header className="navbar">
      <Logo />
      <nav>
        {NAV_LINKS.map(({ to, label }) => (
          <NavLink key={to} to={to} end={to === "/"} className="nav-link">
            {label}
          </NavLink>
        ))}
      </nav>
      <div className="row" style={{ gap: 8 }}>
        <Link to="/login" className="btn btn-light" style={{ fontSize: ".88rem" }}>
          Sign in
        </Link>
        <Link to="/my-visit" className="btn btn-primary">
          My visit ↗
        </Link>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="footer">
      <div>
        <span className="footer-brand">paisley</span>
        <p style={{ opacity: 0.6, fontSize: ".85rem" }}>A season to come together.</p>
      </div>
      <div>
        <nav className="footer-links">
          <a href="#">Plan your visit</a>
          <a href="#">Accessibility</a>
          <a href="#">Contact</a>
          <Link to="/faq">FAQ</Link>
          <Link to="/apply">Become a stallholder</Link>
          <Link to="/privacy">Privacy notice</Link>
        </nav>
        <p className="footer-copy">
          © 2026 Paisley Christmas Market · Prototype privacy notice available
        </p>
      </div>
    </footer>
  );
}

export function PageHeader({ title, subtitle }) {
  return (
    <div className="page-header">
      <h1>{title}</h1>
      {subtitle && <p className="muted">{subtitle}</p>}
    </div>
  );
}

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

export function Pill({ active, onClick, children }) {
  return (
    <button
      type="button"
      className={active ? "pill pill-active" : "pill"}
      onClick={onClick}
    >
      {children}
    </button>
  );
}

export function VendorCard({ vendor, saved, onToggleSave }) {
  return (
    <article className="card vendor-card">
      <div className="vendor-img">
        <img src={marketImage(vendor.image)} alt={vendor.name} />
        {onToggleSave && (
          <button
            type="button"
            className={saved ? "heart saved" : "heart"}
            aria-label={saved ? "Remove vendor from favourites" : "Save vendor"}
            onClick={() => onToggleSave(vendor.id)}
          >
            {saved ? "♥" : "♡"}
          </button>
        )}
      </div>
      <div className="card-body">
        <span className="label">{vendor.category}</span>
        <h3>
          <Link to={`/vendors/${vendor.id}`}>{vendor.name}</Link>
        </h3>
        <p className="muted">{vendor.blurb}</p>
        <span className="meta">Stall {vendor.stall} · Locally made</span>
      </div>
    </article>
  );
}