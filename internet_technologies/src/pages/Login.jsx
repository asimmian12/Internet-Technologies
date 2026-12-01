import { Link } from "react-router-dom";
import { AuthLayout } from "../components/Layouts.jsx";
import { AppleButton, Field, SwitchLink, useAuthForm } from "../components/AuthParts.jsx";
import { login } from "../.config/api.js";

export default function Login() {
  const { form, error, isSubmitting, handleChange, handleSubmit } = useAuthForm(
    { email: "", password: "", rememberMe: true },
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
            <input type="checkbox" name="rememberMe" checked={form.rememberMe} onChange={handleChange} />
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