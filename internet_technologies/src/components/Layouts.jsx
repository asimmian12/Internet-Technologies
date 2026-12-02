import { useEffect, useState } from "react";
import { Outlet, NavLink, Link, useLocation, useNavigate } from "react-router-dom";
import { Navbar, Footer, Logo } from "./Ui.jsx";
import { getCurrentUser, logout } from "../.config/api.js";

// Public pages use the normal website layout, with a navbar and footer.
export function SiteLayout() {
  return (
    <>
      <Navbar />

      {/* Outlet displays the public page selected by the current route. */}
      <main className="container">
        <Outlet />
      </main>

      <Footer />
    </>
  );
}

// This layout is shared by the login, register and forgot-password pages.
// It displays a green information panel on the left and the form on the right.
export function AuthLayout({ eyebrow, title, text, children }) {
  return (
    <div className="auth">
      <aside className="auth-side">
        {/* Display the website logo in its light version. */}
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
            {/* Small heading above the main title. */}
            {eyebrow}
          </span>

          <h1 style={{ color: "#fff", fontSize: "2.6rem", fontWeight: 800, lineHeight: 1.1, marginBottom: 16 }}>
            {title}
          </h1>

          {/* Supporting text underneath the main title. */}
          <p style={{ color: "rgba(255,255,255,.75)", fontSize: ".95rem", lineHeight: 1.65 }}>{text}</p>
        </div>

        <div>
          {/* Decorative star symbol. */}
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

          {/* Display the market dates and location. */}
          <p style={{ color: "#fff", fontWeight: 700, fontSize: ".95rem", marginBottom: 4 }}>20 Nov – 24 Dec 2026</p>
          <p style={{ color: "rgba(255,255,255,.65)", fontSize: ".85rem", marginBottom: 20 }}>
            Abbey Close, Paisley · Free entry
          </p>

          <p style={{ color: "rgba(255,255,255,.35)", fontSize: ".75rem" }}>Made for magical moments.</p>
        </div>
      </aside>

      <section className="auth-main">
        {/* Link back to the website's home page. */}
        <Link to="/" className="auth-back-link">← Back to the market</Link>

        {/* children displays the login, registration or password form. */}
        <div className="auth-form-wrap">{children}</div>

        {/* Footer displayed underneath the authentication form. */}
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

// Store the dashboard information for each type of user.
// Each role has its own home page, heading, account label and navigation links.
// Each link is an array containing its URL, icon and text.
const ROLES = {
  visitor: {
    home: "/my-visit",
    tag: "Visitor",
    message: "Your Christmas, thoughtfully planned.",
    account: "Visitor account",
    group: "Your space",
    links: [
      ["/my-visit", "My visit"],
      ["#favourites", "Favourites"],
      ["#saved-events", "Saved events"],
      ["#notifs", "Notifications"],
    ],
  },
  stallholder: {
    home: "/stallholder",
    tag: "Stallholder",
    message: "Your business, at a glance.",
    account: "Stallholder account",
    group: "Your business",
    links: [
      ["/stallholder", "Overview"],
      ["#profile", "Business profile"],
      ["#applications", "Applications"],
      ["#messages", "Messages"],
    ],
  },
  organiser: {
    home: "/organiser",
    tag: "Organiser",
    message: "Your market, beautifully managed.",
    account: "Organiser account",
    group: "Management",
    links: [
      ["/organiser", "Overview"],
      ["#approvals", "Vendor approvals"],
      ["#events", "Event management"],
      ["#announcements", "Announcements"],
    ],
  },
};

// Links that appear in the Explore section of every dashboard.
const EXPLORE = [
  ["/", "Home"],
  ["/map", "Market map"],
  ["/vendors", "Vendors"],
  ["/events", "Events"],
  ["/my-visit", "My visit"],
];

// Dashboard layout: the sidebar appears on the left,
// while the top navigation bar and selected page appear on the right.
export function DashboardLayout() {
  // useLocation gets information about the current URL.
  const { pathname } = useLocation();

  // useNavigate lets the application redirect the user to another page.
  const navigate = useNavigate();

  // Store the currently signed-in user's details.
  const [user, setUser] = useState(null);

  // Track whether the application is still loading the user's account.
  const [loading, setLoading] = useState(true);

  // Store an error message if loading the account or signing out fails.
  const [error, setError] = useState("");

  // Find which dashboard belongs to the current page URL.
  const pageRole = Object.keys(ROLES).find((name) => ROLES[name].home === pathname);

  // Run this effect when the dashboard loads.
  // It checks whether the user is signed in.
  useEffect(() => {
    getCurrentUser()
      .then((currentUser) => {
        // If a user is signed in, save their details.
        if (currentUser) setUser(currentUser);

        // If nobody is signed in, redirect to the login page.
        else navigate("/login", { replace: true });
      })
      // If the request fails, display the error message.
      .catch((err) => setError(err.message))

      // Stop showing the loading message when the request finishes.
      // This runs whether the request succeeds or fails.
      .finally(() => setLoading(false));
  }, [navigate]);

  // Check whether the signed-in user is visiting the correct dashboard.
  useEffect(() => {
    // If the user's role does not match the current dashboard,
    // redirect them to the dashboard that belongs to their role.
    if (user && pageRole && user.role !== pageRole) {
      navigate(ROLES[user.role]?.home ?? "/", { replace: true });
    }
  }, [user, pageRole, navigate]);

  // This function runs when the user clicks the Sign out button.
  async function handleLogout() {
    try {
      // Send the logout request to the backend.
      await logout();

      // After signing out, redirect the user to the login page.
      navigate("/login", { replace: true });
    } catch (err) {
      // Display an error if the logout request fails.
      setError(err.message);
    }
  }

  // Show a loading message while the account details are being retrieved.
  if (loading) return <main className="container"><p>Loading your account...</p></main>;

  // Display an error message if something went wrong.
  if (error) return <main className="container"><p role="alert">{error}</p></main>;

  // Do not display the dashboard if there is no signed-in user
  // or if their role does not match the current dashboard.
  if (!user || user.role !== pageRole) return null;

  // Get the navigation and display information for the user's role.
  const role = ROLES[user.role];

  return (
    <div className="dash">
      <aside className="sidebar">
        <div style={{ marginBottom: 24 }}>
          <Logo />
        </div>

        {/* Display links that are available to all dashboard users. */}
        <span className="label" style={{ padding: "0 10px" }}>Explore</span>

        {/* map() creates a navigation link for each item in EXPLORE. */}
        {EXPLORE.map(([to, label]) => (
          <NavLink key={to} to={to} end className="side-link">
            {label}
          </NavLink>
        ))}

        {/* Display the navigation heading for the user's role. */}
        <span className="label" style={{ padding: "0 10px", marginTop: 8 }}>{role.group}</span>

        {/* Display links that are specific to the user's role. */}
        {role.links.map(([href, icon, label], index) => (
          <a key={label} href={href} className={index === 0 ? "side-link active" : "side-link"}>
            <span className="side-icon">{icon}</span>
            {label}
          </a>
        ))}

        {/* A small section promoting the Christmas market. */}
        <div className="sidebar-promo">
          <strong style={{ display: "block", marginBottom: 4 }}>A little festive magic.</strong>
          <p style={{ fontSize: ".82rem", color: "var(--muted)", marginBottom: 8 }}>
            20 Nov–24 Dec 2026
            <br />
            Abbey Close, Paisley
          </p>

          {/* Link back to the public market website. */}
          <Link to="/" style={{ color: "var(--green)", fontWeight: 700, fontSize: ".82rem" }}>
            View the market →
          </Link>
        </div>

        {/* Display the signed-in user's name and account type. */}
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
            {/* Show the first letter of the user's name. */}
            {user.name.charAt(0)}
          </div>

          <div>
            <strong style={{ display: "block", fontSize: ".88rem" }}>{user.name}</strong>
            <small className="muted">{role.account}</small>
          </div>
        </div>
      </aside>

      <div className="dash-main">
        {/* The top bar displays a message, the user's role and sign-out button. */}
        <div className="dash-top">
          <span className="dash-top-msg">{role.message}</span>
          <span className="badge">{role.tag}</span>
          <span style={{ fontSize: "1.2rem", color: "var(--muted)", cursor: "pointer" }}></span>

          {/* Clicking this button runs the handleLogout function. */}
          <button type="button" className="link-btn" onClick={handleLogout}>Sign out</button>
        </div>

        {/* Outlet displays the dashboard page selected by the current route.
            The user object is passed to that page using Outlet context. */}
        <div className="dash-content">
          <Outlet context={{ user }} />
        </div>
      </div>
    </div>
  );
}