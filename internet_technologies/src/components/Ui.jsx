
import { Link, NavLink } from "react-router-dom";
import { marketImage } from "../data.js";

// Store the links that appear in the main navigation bar.
const NAV_LINKS = [
  { to: "/", label: "Home" },
  { to: "/map", label: "Map" },
  { to: "/vendors", label: "Vendors" },
  { to: "/events", label: "Events" },
];

// Reusable website logo.
// The light prop changes the logo's styling when it is used on a dark background.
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

// Main navigation bar displayed at the top of public pages.
export function Navbar() {
  return (
    <header className="navbar">
      {/* Display the website logo. */}
      <Logo />

      {/* Create a navigation link for each item in NAV_LINKS. */}
      <nav>
        {NAV_LINKS.map(({ to, label }) => (
          <NavLink key={to} to={to} end={to === "/"} className="nav-link">
            {label}
          </NavLink>
        ))}
      </nav>

      {/* Buttons on the right side of the navigation bar. */}
      <div className="row" style={{ gap: 8 }}>
        {/* Link to the login page. */}
        <Link to="/login" className="btn btn-light" style={{ fontSize: ".88rem" }}>
          Sign in
        </Link>

        {/* Link to the visitor's personal visit page. */}
        <Link to="/my-visit" className="btn btn-primary">
          My visit ↗
        </Link>
      </div>
    </header>
  );
}

// Footer displayed at the bottom of public pages.
export function Footer() {
  return (
    <footer className="footer">
      <div>
        <span className="footer-brand">paisley</span>
        <p style={{ opacity: 0.6, fontSize: ".85rem" }}>A season to come together.</p>
      </div>

      {/* Links to useful pages and information. */}
      <div>
        <nav className="footer-links">
          <a href="#">Plan your visit</a>
          <a href="#">Accessibility</a>
          <a href="#">Contact</a>
          <Link to="/faq">FAQ</Link>
          <Link to="/apply">Become a stallholder</Link>
          <Link to="/privacy">Privacy notice</Link>
        </nav>

        {/* Copyright and privacy notice information. */}
        <p className="footer-copy">
          © 2026 Paisley Christmas Market · Prototype privacy notice available
        </p>
      </div>
    </footer>
  );
}

// Reusable heading for pages.
// The subtitle is optional and only appears when one is provided.
export function PageHeader({ title, subtitle }) {
  return (
    <div className="page-header">
      <h1>{title}</h1>

      {/* Only display the subtitle if it has a value. */}
      {subtitle && <p className="muted">{subtitle}</p>}
    </div>
  );
}

// Reusable heading for sections, with an optional link on the right.
export function SectionHeader({ title, linkTo, linkLabel }) {
  return (
    <div className="section-header">
      <h2>{title}</h2>

      {/* Display the link button only when linkTo is provided. */}
      {linkTo && (
        <Link to={linkTo} className="btn btn-light" style={{ fontSize: ".88rem" }}>
          {linkLabel} →
        </Link>
      )}
    </div>
  );
}

// Reusable button used for selecting or filtering items.
// The active prop changes its styling when the button is selected.
export function Pill({ active, onClick, children }) {
  return (
    <button
      type="button"
      className={active ? "pill pill-active" : "pill"}
      onClick={onClick}
    >
      {/* Display the button's text or other content. */}
      {children}
    </button>
  );
}

// Reusable card displaying information about a market vendor.
export function VendorCard({ vendor, saved, onToggleSave }) {
  return (
    <article className="card vendor-card">
      <div className="vendor-img">
        {/* Display the vendor's image using the image path from marketImage(). */}
        <img src={marketImage(vendor.image)} alt={vendor.name} />

        {/* Only show the favourite button when onToggleSave is provided. */}
        {onToggleSave && (
          <button
            type="button"
            className={saved ? "heart saved" : "heart"}
            // Describe the button's purpose for screen readers.
            aria-label={saved ? "Remove vendor from favourites" : "Save vendor"}
            // Call onToggleSave with the vendor's ID when clicked.
            onClick={() => onToggleSave(vendor.id)}
          >
            {/* Show a filled heart if saved, otherwise show an empty heart. */}
            {saved ? "♥" : "♡"}
          </button>
        )}
      </div>

      <div className="card-body">
        {/* Display the vendor's category. */}
        <span className="label">{vendor.category}</span>

        <h3>
          {/* Link to the individual vendor details page using its ID. */}
          <Link to={`/vendors/${vendor.id}`}>{vendor.name}</Link>
        </h3>

        {/* Short description of the vendor's business. */}
        <p className="muted">{vendor.blurb}</p>

        {/* Display the stall number and a short description. */}
        <span className="meta">Stall {vendor.stall} · Locally made</span>
      </div>
    </article>
  );
}