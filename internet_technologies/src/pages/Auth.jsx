import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthLayout } from "../components/Layouts.jsx";
import { login, register } from "../.config/api.js";

/* ── Reusable labelled input field ────────────────────────────────────────── */
function Field({ label, type = "text", placeholder, value, onChange, required, minLength }) {
  const [show, setShow] = useState(false);
  const isPwd = type === "password";
  return (
    <label className="field">
      <span>{label}</span>
      <div className="field-box">
        <input
          type={isPwd && show ? "text" : type}
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          required={required}
          minLength={minLength}
        />
        {isPwd && (
          <button type="button" className="link-btn" onClick={() => setShow(!show)}>
            {show ? "Hide" : "Show"}
          </button>
        )}
      </div>
    </label>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   LOGIN  (/login)
   Design: green left panel + right form with Apple SSO, email/password,
           remember-me, forgot password, create account, organiser sign in.
══════════════════════════════════════════════════════════════════════════════ */
export function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v }));
  const navigate = useNavigate();

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      await login(form);
      navigate("/my-visit");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AuthLayout
      eyebrow="YOUR CHRISTMAS, TOGETHER"
      title={<>Welcome back<br />to the magic.</>}
      text="Your favourite makers, memorable moments and a market day that feels like you."
    >
      <h1 className="auth-heading">Welcome back.</h1>
      <p className="muted auth-sub">Sign in to make the most of your visit.</p>

      {/* Apple SSO */}
      <button className="btn btn-light block auth-sso" type="button" disabled title="Apple sign-in is not configured">Apple sign-in is not configured</button>

      <div className="auth-divider">or sign in with email</div>

      <form onSubmit={handleSubmit} style={{ display: "grid", gap: 4 }}>
        <Field
          label="Email address"
          type="email"
          placeholder="you@example.com"
          value={form.email}
          onChange={set("email")}
          required
        />
        <Field
          label="Password"
          type="password"
          placeholder="Enter your password"
          value={form.password}
          onChange={set("password")}
          required
        />

        <div className="row between" style={{ marginTop: 14 }}>
          <label className="check-row">
            <input type="checkbox" defaultChecked />
            <span>Remember me</span>
          </label>
          <Link to="/forgot-password" className="link" style={{ fontSize: ".88rem" }}>
            Forgot password?
          </Link>
        </div>

        {error && <p role="alert" className="muted">{error}</p>}
        <button className="btn btn-primary block" style={{ marginTop: 20 }} disabled={isSubmitting}>
          {isSubmitting ? "Signing in..." : "Sign in"}
        </button>
      </form>

      <p style={{ textAlign: "center", fontSize: ".88rem", marginTop: 10 }}>
        <span className="muted">New to the market? </span>
        <Link to="/register" className="link">Create an account</Link>
      </p>
      <p style={{ textAlign: "center", fontSize: ".88rem", marginTop: 10 }}>
        <span className="muted">Here to manage the market? </span>
        <Link to="/organiser" className="link">Organiser sign in →</Link>
      </p>
    </AuthLayout>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   REGISTER  (/register)
   Design: same split layout, Apple SSO, first+last name side-by-side,
           email, password with hint, terms checkbox, create account CTA.
══════════════════════════════════════════════════════════════════════════════ */
export function Register() {
  const [form, setForm] = useState({ first: "", last: "", email: "", password: "", acceptedTerms: false });
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v }));
  const navigate = useNavigate();

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      await register({
        firstName: form.first,
        lastName: form.last,
        email: form.email,
        password: form.password,
        acceptedTerms: form.acceptedTerms,
      });
      navigate("/my-visit");
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AuthLayout
      eyebrow="MAKE IT YOUR MARKET"
      title={<>More wonder.<br />Made personal.</>}
      text="Save the stalls you love. Find your festive favourites. Keep every magical plan in one place."
    >
      <h1 className="auth-heading">Create your account.</h1>
      <p className="muted auth-sub">A few details. A season of possibilities.</p>

      <button className="btn btn-light block auth-sso" type="button" disabled title="Apple sign-in is not configured">Apple sign-in is not configured</button>
      <div className="auth-divider">or register with email</div>

      <form onSubmit={handleSubmit} style={{ display: "grid", gap: 4 }}>
        {/* First + Last name side by side */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <Field label="First name" placeholder="Alex"     value={form.first} onChange={set("first")} required />
          <Field label="Last name"  placeholder="Campbell" value={form.last}  onChange={set("last")} required />
        </div>

        <Field
          label="Email address"
          type="email"
          placeholder="you@example.com"
          value={form.email}
          onChange={set("email")}
          required
        />
        <Field
          label="Password"
          type="password"
          placeholder="Create a password"
          value={form.password}
          onChange={set("password")}
          required
          minLength={8}
        />
        <p className="muted" style={{ fontSize: ".8rem" }}>
          Use 8+ characters, with a number and a symbol.
        </p>

        <label className="check-row" style={{ marginTop: 10 }}>
          <input type="checkbox" required checked={form.acceptedTerms} onChange={(event) => set("acceptedTerms")(event.target.checked)} />
          <span style={{ fontSize: ".85rem" }}>
            I agree to the{" "}
            <span>Terms of Service</span>
            {" "}and{" "}
            <Link to="/privacy" className="link">Privacy Notice</Link>.
          </span>
        </label>

        {error && <p role="alert" className="muted">{error}</p>}
        <button className="btn btn-primary block" style={{ marginTop: 18 }} disabled={isSubmitting}>
          {isSubmitting ? "Creating account..." : "Create account"}
        </button>
      </form>

      <p style={{ textAlign: "center", fontSize: ".88rem", marginTop: 10 }}>
        <span className="muted">Already have an account? </span>
        <Link to="/login" className="link">Sign in</Link>
      </p>
    </AuthLayout>
  );
}

/* ═══════════════════════════════════════════════════════════════════════════
   FORGOT PASSWORD  (/forgot-password)
   Design: arrow-icon in mint circle, heading, email field, send button,
           mint info box, back-to-sign-in link.
══════════════════════════════════════════════════════════════════════════════ */
export function ForgotPassword() {
  return (
    <AuthLayout
      eyebrow="A LITTLE HELPING HAND"
      title={<>Let's get you<br />back in.</>}
      text="The best moments are still waiting. We'll help you pick up where you left off."
    >
      {/* Arrow icon in a mint circle */}
      <div
        style={{
          width: 52, height: 52, borderRadius: 14, background: "var(--mint)",
          display: "grid", placeItems: "center", fontSize: "1.1rem", marginBottom: 24,
        }}
      >
        ↗
      </div>

      <h1 className="auth-heading">Forgot your password?</h1>
      <p className="muted auth-sub">
        Password reset email is not configured for this prototype. Contact the market administrator to recover your account.
      </p>

      {/* Mint info box */}
      <div
        style={{
          background: "var(--mint)", borderRadius: 14, padding: "16px 18px", marginTop: 20,
        }}
      >
        <strong style={{ display: "block", fontSize: ".9rem", marginBottom: 4 }}>
          "Account recovery"
        </strong>
        <small className="muted">
          A secure email delivery service must be configured before this feature can be enabled.
        </small>
      </div>

      <p style={{ textAlign: "center", marginTop: 24, fontSize: ".88rem" }}>
        <Link to="/login" className="link">← Back to sign in</Link>
      </p>
    </AuthLayout>
  );
}
