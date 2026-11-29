import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthLayout } from "../components/Layouts.jsx";
import { login, register } from "../.config/api.js";

// Labelled input. Password fields get a Show/Hide button.
function Field({ label, type = "text", ...inputProps }) {
  const [show, setShow] = useState(false);
  const isPassword = type === "password";

  return (
    <label className="field">
      <span>{label}</span>
      <div className="field-box">
        <input type={isPassword && show ? "text" : type} {...inputProps} />
        {isPassword && (
          <button type="button" className="link-btn" onClick={() => setShow(!show)}>
            {show ? "Hide" : "Show"}
          </button>
        )}
      </div>
    </label>
  );
}

// Shared form state and submit logic for Login and Register.
function useAuthForm(initialValues, submit) {
  const [form, setForm] = useState(initialValues);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  function handleChange(event) {
    const { name, type, value, checked } = event.target;
    setForm({ ...form, [name]: type === "checkbox" ? checked : value });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      await submit(form);
      navigate("/my-visit");
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return { form, error, isSubmitting, handleChange, handleSubmit };
}

function AppleButton() {
  return (
    <button className="btn btn-light block auth-sso" type="button" disabled>
      Apple sign-in is not configured
    </button>
  );
}

function SwitchLink({ text, to, children }) {
  return (
    <p style={{ textAlign: "center", fontSize: ".88rem", marginTop: 10 }}>
      <span className="muted">{text} </span>
      <Link to={to} className="link">{children}</Link>
    </p>
  );
}

export function Login() {
  const { form, error, isSubmitting, handleChange, handleSubmit } = useAuthForm(
    { email: "", password: "" },
    login
  );

  return (
    <AuthLayout
      eyebrow="YOUR CHRISTMAS, TOGETHER"
      title={<>Welcome back<br />to the magic.</>}
      text="Your favourite makers, memorable moments and a market day that feels like you."
    >
      <h1 className="auth-heading">Welcome back.</h1>
      <p className="muted auth-sub">Sign in to make the most of your visit.</p>

      <AppleButton />
      <div className="auth-divider">or sign in with email</div>

      <form onSubmit={handleSubmit} style={{ display: "grid", gap: 4 }}>
        <Field
          label="Email address"
          type="email"
          name="email"
          placeholder="you@example.com"
          value={form.email}
          onChange={handleChange}
          required
        />
        <Field
          label="Password"
          type="password"
          name="password"
          placeholder="Enter your password"
          value={form.password}
          onChange={handleChange}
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

      <SwitchLink text="New to the market?" to="/register">Create an account</SwitchLink>
      <SwitchLink text="Here to manage the market?" to="/organiser">Organiser sign in →</SwitchLink>
    </AuthLayout>
  );
}

export function Register() {
  const { form, error, isSubmitting, handleChange, handleSubmit } = useAuthForm(
    { firstName: "", lastName: "", email: "", password: "", acceptedTerms: false },
    register
  );

  return (
    <AuthLayout
      eyebrow="MAKE IT YOUR MARKET"
      title={<>More wonder.<br />Made personal.</>}
      text="Save the stalls you love. Find your festive favourites. Keep every magical plan in one place."
    >
      <h1 className="auth-heading">Create your account.</h1>
      <p className="muted auth-sub">A few details. A season of possibilities.</p>

      <AppleButton />
      <div className="auth-divider">or register with email</div>

      <form onSubmit={handleSubmit} style={{ display: "grid", gap: 4 }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <Field
            label="First name"
            name="firstName"
            placeholder="Alex"
            value={form.firstName}
            onChange={handleChange}
            required
          />
          <Field
            label="Last name"
            name="lastName"
            placeholder="Campbell"
            value={form.lastName}
            onChange={handleChange}
            required
          />
        </div>

        <Field
          label="Email address"
          type="email"
          name="email"
          placeholder="you@example.com"
          value={form.email}
          onChange={handleChange}
          required
        />
        <Field
          label="Password"
          type="password"
          name="password"
          placeholder="Create a password"
          value={form.password}
          onChange={handleChange}
          required
          minLength={8}
        />
        <p className="muted" style={{ fontSize: ".8rem" }}>
          Use 8+ characters, with a number and a symbol.
        </p>

        <label className="check-row" style={{ marginTop: 10 }}>
          <input
            type="checkbox"
            name="acceptedTerms"
            checked={form.acceptedTerms}
            onChange={handleChange}
            required
          />
          <span style={{ fontSize: ".85rem" }}>
            I agree to the Terms of Service and{" "}
            <Link to="/privacy" className="link">Privacy Notice</Link>.
          </span>
        </label>

        {error && <p role="alert" className="muted">{error}</p>}
        <button className="btn btn-primary block" style={{ marginTop: 18 }} disabled={isSubmitting}>
          {isSubmitting ? "Creating account..." : "Create account"}
        </button>
      </form>

      <SwitchLink text="Already have an account?" to="/login">Sign in</SwitchLink>
    </AuthLayout>
  );
}

export function ForgotPassword() {
  return (
    <AuthLayout
      eyebrow="A LITTLE HELPING HAND"
      title={<>Let's get you<br />back in.</>}
      text="The best moments are still waiting. We'll help you pick up where you left off."
    >
      <div
        style={{
          width: 52,
          height: 52,
          borderRadius: 14,
          background: "var(--mint)",
          display: "grid",
          placeItems: "center",
          fontSize: "1.1rem",
          marginBottom: 24,
        }}
      >
        ↗
      </div>

      <h1 className="auth-heading">Forgot your password?</h1>
      <p className="muted auth-sub">
        Password reset email is not configured for this prototype. Contact the market
        administrator to recover your account.
      </p>

      <div style={{ background: "var(--mint)", borderRadius: 14, padding: "16px 18px", marginTop: 20 }}>
        <strong style={{ display: "block", fontSize: ".9rem", marginBottom: 4 }}>
          Account recovery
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