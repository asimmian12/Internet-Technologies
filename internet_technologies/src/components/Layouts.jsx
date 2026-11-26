import { useEffect, useState } from "react";
import { Outlet, NavLink, Link, useLocation, useNavigate } from "react-router-dom";
import { Navbar, Footer, Logo } from "./Ui.jsx";
import { getCurrentUser, logout } from "../.config/api.js";

/* ══════════════════════════════════════════════════════════════════════════
   SITE LAYOUT  — public pages (navbar top + footer bottom)
══════════════════════════════════════════════════════════════════════════════ */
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

/* ══════════════════════════════════════════════════════════════════════════
   AUTH LAYOUT  — 38 % green left panel  +  62 % light right form
   Matches Login / Register / ForgotPassword designs exactly.
══════════════════════════════════════════════════════════════════════════════ */
export function AuthLayout({ eyebrow, title, text, children }) {
  return (
    <div className="auth">

      {/* ── Left green panel ───────────────────────────────────────────── */}
      <aside className="auth-side">
        {/* Logo */}
        <Logo light />

        {/* Marketing headline */}
        <div>
          <span
            style={{
              display: "block", fontSize: ".68rem", letterSpacing: ".1em",
              textTransform: "uppercase", color: "rgba(255,255,255,.55)", marginBottom: 14,
            }}
          >
            {eyebrow}
          </span>
          <h1 style={{ color: "#fff", fontSize: "2.6rem", fontWeight: 800, lineHeight: 1.1, marginBottom: 16 }}>
            {title}
          </h1>
          <p style={{ color: "rgba(255,255,255,.75)", fontSize: ".95rem", lineHeight: 1.65 }}>
            {text}
          </p>
        </div>

        {/* Gold four-pointed star + tagline */}
        <div>
          {/* Gold ✦ diamond star — matches design */}
          <div
            style={{
              fontSize: "5.5rem", lineHeight: 1,
              color: "#c49a3c",   /* gold */
              marginBottom: 20,
              fontFamily: "serif",
            }}
          >
            ✦
          </div>
          <p style={{ color: "#fff", fontWeight: 700, fontSize: "1.05rem", marginBottom: 2 }}>
            A little wonder.
          </p>
          <p style={{ color: "#fff", fontWeight: 700, fontSize: "1.05rem" }}>
            A lot to discover.
          </p>
        </div>

        {/* Footer info */}
        <div>
          <hr style={{ border: 0, borderTop: "1px solid rgba(255,255,255,.18)", marginBottom: 14 }} />
          <p style={{ color: "#fff", fontWeight: 700, fontSize: ".95rem", marginBottom: 4 }}>
            20 Nov – 24 Dec 2026
          </p>
          <p style={{ color: "rgba(255,255,255,.65)", fontSize: ".85rem", marginBottom: 20 }}>
            Abbey Close, Paisley · Free entry
          </p>
          <p style={{ color: "rgba(255,255,255,.35)", fontSize: ".75rem" }}>
            Made for magical moments.
          </p>
        </div>
      </aside>

      {/* ── Right form panel ───────────────────────────────────────────── */}
      <section className="auth-main">
        {/* Back link top-left */}
        <Link to="/" className="auth-back-link">← Back to the market</Link>

        {/* Centred form area */}
        <div className="auth-form-wrap">
          {children}
        </div>

        {/* Footer */}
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

/* ══════════════════════════════════════════════════════════════════════════
   DASHBOARD LAYOUT  — sidebar left  +  topbar + content right
   Shared by Visitor / Stallholder / Organiser dashboards.
══════════════════════════════════════════════════════════════════════════════ */
const ROLES = {
  "/my-visit": {
    tag: "Visitor",
    topMsg: "Your Christmas, thoughtfully planned.",
    account: "Visitor account",
    group: "Your space",
    links: [
      ["/my-visit",     "♡",  "My visit",     true  ],
      ["#favourites",   "♡",  "Favourites",   false ],
      ["#saved-events", "📅", "Saved events", false ],
      ["#notifs",       "🔔", "Notifications",false ],
    ],
  },
  "/stallholder": {
    tag: "Stallholder",
    topMsg: "Your business, at a glance.",
    account: "Stallholder account",
    group: "Your business",
    links: [
      ["/stallholder",   "📊", "Overview",         true  ],
      ["#profile",       "👤", "Business profile", false ],
      ["#applications",  "📋", "Applications",     false ],
      ["#messages",      "✉️", "Messages",         false ],
    ],
  },
  "/organiser": {
    tag: "Organiser",
    topMsg: "Your market, beautifully managed.",
    account: "Organiser account",
    group: "Management",
    links: [
      ["/organiser",        "📊", "Overview",         true  ],
      ["#approvals",        "✅", "Vendor approvals", false ],
      ["#events",           "📅", "Event management", false ],
      ["#announcements",    "📢", "Announcements",    false ],
    ],
  },
};

const EXPLORE = [
  ["/",         "🏠",  "Home"],
  ["/map",      "🗺️", "Market map"],
  ["/vendors",  "🛍️", "Vendors"],
  ["/events",   "📅",  "Events"],
  ["/my-visit", "♡",   "My visit"],
];

const DASHBOARD_ROLES = {
  "/my-visit": "visitor",
  "/stallholder": "stallholder",
  "/organiser": "organiser",
};

const ROLE_HOME = {
  visitor: "/my-visit",
  stallholder: "/stallholder",
  organiser: "/organiser",
};

export function DashboardLayout() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getCurrentUser()
      .then((currentUser) => {
        if (!currentUser) {
          navigate("/login", { replace: true });
          return;
        }
        setUser(currentUser);
      })
      .catch((requestError) => setError(requestError.message))
      .finally(() => setIsLoading(false));
  }, [navigate]);

  useEffect(() => {
    const requiredRole = DASHBOARD_ROLES[pathname];
    if (user && requiredRole && user.role !== requiredRole) {
      navigate(ROLE_HOME[user.role] || "/", { replace: true });
    }
  }, [user, pathname, navigate]);

  async function handleLogout() {
    try {
      await logout();
      navigate("/login", { replace: true });
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  if (isLoading) {
    return <main className="container"><p>Loading your account...</p></main>;
  }

  if (error) {
    return <main className="container"><p role="alert">{error}</p></main>;
  }

  if (!user) return null;
  if (DASHBOARD_ROLES[pathname] !== user.role) return null;

  const role = { ...(ROLES[pathname] ?? ROLES["/my-visit"]), name: user.name };

  return (
    <div className="dash">

      {/* ── Sidebar ─────────────────────────────────────────────────────── */}
      <aside className="sidebar">
        <div style={{ marginBottom: 24 }}>
          <Logo />
        </div>

        {/* Explore section */}
        <span className="label" style={{ padding: "0 10px" }}>Explore</span>
        {EXPLORE.map(([to, icon, label]) => (
          <NavLink key={to} to={to} end className="side-link">
            <span className="side-icon">{icon}</span>
            {label}
          </NavLink>
        ))}

        {/* Role section */}
        <span className="label" style={{ padding: "0 10px", marginTop: 8 }}>{role.group}</span>
        {role.links.map(([href, icon, label, active]) => (
          <a
            key={label}
            href={href}
            className={`side-link ${active ? "active" : ""}`}
          >
            <span className="side-icon">{icon}</span>
            {label}
          </a>
        ))}

        {/* Promo tile */}
        <div className="sidebar-promo">
          <strong style={{ display: "block", marginBottom: 4 }}>A little festive magic.</strong>
          <p style={{ fontSize: ".82rem", color: "var(--muted)", marginBottom: 8 }}>
            20 Nov–24 Dec 2026<br />Abbey Close, Paisley
          </p>
          <Link to="/" style={{ color: "var(--green)", fontWeight: 700, fontSize: ".82rem" }}>
            View the market →
          </Link>
        </div>

        {/* User row */}
        <div className="sidebar-user">
          <div
            style={{
              width: 32, height: 32, borderRadius: "50%", background: "var(--mint)",
              display: "grid", placeItems: "center", fontSize: ".8rem", fontWeight: 700,
              flexShrink: 0,
            }}
          >
            {role.name.charAt(0)}
          </div>
          <div>
            <strong style={{ display: "block", fontSize: ".88rem" }}>{role.name}</strong>
            <small className="muted">{role.account}</small>
          </div>
        </div>
      </aside>

      {/* ── Main area ───────────────────────────────────────────────────── */}
      <div className="dash-main">
        {/* Top bar */}
        <div className="dash-top">
          <span className="dash-top-msg">{role.topMsg}</span>
          <span className="badge">{role.tag}</span>
          <span style={{ fontSize: "1.2rem", color: "var(--muted)", cursor: "pointer" }}>🔔</span>
          <button type="button" className="link-btn" onClick={handleLogout}>Sign out</button>
        </div>

        {/* Page content */}
        <div className="dash-content">
          <Outlet context={{ user }} />
        </div>
      </div>
    </div>
  );
}
