import { useEffect, useState } from "react";
import { Outlet, NavLink, Link, useLocation, useNavigate } from "react-router-dom";
import { Navbar, Footer, Logo } from "./Ui.jsx";
import { getCurrentUser, logout } from "../.config/api.js";

// Public pages: navbar on top, footer at the bottom
export function SiteLayout() {
  return (
    <>
      <Navbar />
      <main className="container">
        <Outlet />
      </main>
      <Footer />
    </>
  );
}

// Login, register and forgot password: green panel on the left, form on the right
export function AuthLayout({ eyebrow, title, text, children }) {
  return (
    <div className="auth">
      <aside className="auth-side">
        <Logo light />

        <div>
          <span
            style={{
              display: "block",
              fontSize: ".68rem",
              letterSpacing: ".1em",
              textTransform: "uppercase",
              color: "rgba(255,255,255,.55)",
              marginBottom: 14,
            }}
          >
            {eyebrow}
          </span>
          <h1 style={{ color: "#fff", fontSize: "2.6rem", fontWeight: 800, lineHeight: 1.1, marginBottom: 16 }}>
            {title}
          </h1>
          <p style={{ color: "rgba(255,255,255,.75)", fontSize: ".95rem", lineHeight: 1.65 }}>{text}</p>
        </div>

        <div>
          <div style={{ fontSize: "5.5rem", lineHeight: 1, color: "#c49a3c", marginBottom: 20, fontFamily: "serif" }}>
            ✦
          </div>
          <p style={{ color: "#fff", fontWeight: 700, fontSize: "1.05rem" }}>
            A little wonder.
            <br />
            A lot to discover.
          </p>
        </div>

        <div>
          <hr style={{ border: 0, borderTop: "1px solid rgba(255,255,255,.18)", marginBottom: 14 }} />
          <p style={{ color: "#fff", fontWeight: 700, fontSize: ".95rem", marginBottom: 4 }}>20 Nov – 24 Dec 2026</p>
          <p style={{ color: "rgba(255,255,255,.65)", fontSize: ".85rem", marginBottom: 20 }}>
            Abbey Close, Paisley · Free entry
          </p>
          <p style={{ color: "rgba(255,255,255,.35)", fontSize: ".75rem" }}>Made for magical moments.</p>
        </div>
      </aside>

      <section className="auth-main">
        <Link to="/" className="auth-back-link">← Back to the market</Link>

        <div className="auth-form-wrap">{children}</div>

        <footer className="auth-page-footer">
          <span>© 2026 Paisley Christmas Market</span>
          <span style={{ display: "flex", gap: 20 }}>
            <a href="#" className="muted">Privacy</a>
            <a href="#" className="muted">Terms</a>
          </span>
        </footer>
      </section>
    </div>
  );
}

// One entry per role. "home" is the dashboard page for that role.
// Each link is [href, icon, label]; the first link is shown as active.
const ROLES = {
  visitor: {
    home: "/my-visit",
    tag: "Visitor",
    message: "Your Christmas, thoughtfully planned.",
    account: "Visitor account",
    group: "Your space",
    links: [
      ["/my-visit", "♡", "My visit"],
      ["#favourites", "♡", "Favourites"],
      ["#saved-events", "📅", "Saved events"],
      ["#notifs", "🔔", "Notifications"],
    ],
  },
  stallholder: {
    home: "/stallholder",
    tag: "Stallholder",
    message: "Your business, at a glance.",
    account: "Stallholder account",
    group: "Your business",
    links: [
      ["/stallholder", "📊", "Overview"],
      ["#profile", "👤", "Business profile"],
      ["#applications", "📋", "Applications"],
      ["#messages", "✉️", "Messages"],
    ],
  },
  organiser: {
    home: "/organiser",
    tag: "Organiser",
    message: "Your market, beautifully managed.",
    account: "Organiser account",
    group: "Management",
    links: [
      ["/organiser", "📊", "Overview"],
      ["#approvals", "✅", "Vendor approvals"],
      ["#events", "📅", "Event management"],
      ["#announcements", "📢", "Announcements"],
    ],
  },
};

const EXPLORE = [
  ["/", "🏠", "Home"],
  ["/map", "🗺️", "Market map"],
  ["/vendors", "🛍️", "Vendors"],
  ["/events", "📅", "Events"],
  ["/my-visit", "♡", "My visit"],
];

// Dashboard pages: sidebar on the left, top bar and page content on the right
export function DashboardLayout() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // The role this page belongs to
  const pageRole = Object.keys(ROLES).find((name) => ROLES[name].home === pathname);

  // Load the signed-in user, or send them to the login page
  useEffect(() => {
    getCurrentUser()
      .then((currentUser) => {
        if (currentUser) setUser(currentUser);
        else navigate("/login", { replace: true });
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [navigate]);

  // Wrong dashboard for this user, so send them to their own
  useEffect(() => {
    if (user && pageRole && user.role !== pageRole) {
      navigate(ROLES[user.role]?.home ?? "/", { replace: true });
    }
  }, [user, pageRole, navigate]);

  async function handleLogout() {
    try {
      await logout();
      navigate("/login", { replace: true });
    } catch (err) {
      setError(err.message);
    }
  }

  if (loading) return <main className="container"><p>Loading your account...</p></main>;
  if (error) return <main className="container"><p role="alert">{error}</p></main>;
  if (!user || user.role !== pageRole) return null;

  const role = ROLES[user.role];

  return (
    <div className="dash">
      <aside className="sidebar">
        <div style={{ marginBottom: 24 }}>
          <Logo />
        </div>

        <span className="label" style={{ padding: "0 10px" }}>Explore</span>
        {EXPLORE.map(([to, icon, label]) => (
          <NavLink key={to} to={to} end className="side-link">
            <span className="side-icon">{icon}</span>
            {label}
          </NavLink>
        ))}

        <span className="label" style={{ padding: "0 10px", marginTop: 8 }}>{role.group}</span>
        {role.links.map(([href, icon, label], index) => (
          <a key={label} href={href} className={index === 0 ? "side-link active" : "side-link"}>
            <span className="side-icon">{icon}</span>
            {label}
          </a>
        ))}

        <div className="sidebar-promo">
          <strong style={{ display: "block", marginBottom: 4 }}>A little festive magic.</strong>
          <p style={{ fontSize: ".82rem", color: "var(--muted)", marginBottom: 8 }}>
            20 Nov–24 Dec 2026
            <br />
            Abbey Close, Paisley
          </p>
          <Link to="/" style={{ color: "var(--green)", fontWeight: 700, fontSize: ".82rem" }}>
            View the market →
          </Link>
        </div>

        <div className="sidebar-user">
          <div
            style={{
              width: 32,
              height: 32,
              borderRadius: "50%",
              background: "var(--mint)",
              display: "grid",
              placeItems: "center",
              fontSize: ".8rem",
              fontWeight: 700,
              flexShrink: 0,
            }}
          >
            {user.name.charAt(0)}
          </div>
          <div>
            <strong style={{ display: "block", fontSize: ".88rem" }}>{user.name}</strong>
            <small className="muted">{role.account}</small>
          </div>
        </div>
      </aside>

      <div className="dash-main">
        <div className="dash-top">
          <span className="dash-top-msg">{role.message}</span>
          <span className="badge">{role.tag}</span>
          <span style={{ fontSize: "1.2rem", color: "var(--muted)", cursor: "pointer" }}>🔔</span>
          <button type="button" className="link-btn" onClick={handleLogout}>Sign out</button>
        </div>

        <div className="dash-content">
          <Outlet context={{ user }} />
        </div>
      </div>
    </div>
  );
}