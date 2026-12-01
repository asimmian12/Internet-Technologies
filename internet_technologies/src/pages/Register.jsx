import { Link } from "react-router-dom";
import { AuthLayout } from "../components/Layouts.jsx";
import { AppleButton, Field, SwitchLink, useAuthForm } from "../components/AuthParts.jsx";
import { register } from "../.config/api.js";

export default function Register() {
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
            maxLength={100}
            value={form.firstName}
            onChange={handleChange}
            required
          />
          <Field
            label="Last name"
            name="lastName"
            placeholder="Campbell"
            maxLength={100}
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