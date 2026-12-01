import { useState } from "react";
import { Link } from "react-router-dom";
import { AuthLayout } from "../components/Layouts.jsx";
import { Field } from "../components/AuthParts.jsx";
import { forgotPassword } from "../.config/api.js";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      const result = await forgotPassword(email);
      setMessage(result.message);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AuthLayout
      eyebrow="A LITTLE HELPING HAND"
      title={<>Let's get you<br />back in.</>}
      text="The best moments are still waiting. We'll help you pick up where you left off."
    >
      <h1 className="auth-heading">Forgot your password?</h1>
      <p className="muted auth-sub">
        Enter the email address on your account and we'll send a link to choose a new password.
        The link works once and expires after one hour.
      </p>

      {message ? (
        <div style={{ background: "var(--mint)", borderRadius: 14, padding: "16px 18px", marginTop: 20 }}>
          <strong style={{ display: "block", fontSize: ".9rem", marginBottom: 4 }}>Check your email</strong>
          <small className="muted">{message}</small>
        </div>
      ) : (
        <form onSubmit={handleSubmit} style={{ display: "grid", gap: 4, marginTop: 20 }}>
          <Field
            label="Email address"
            type="email"
            name="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          {error && <p role="alert" className="muted">{error}</p>}
          <button className="btn btn-primary block" style={{ marginTop: 16 }} disabled={isSubmitting}>
            {isSubmitting ? "Sending..." : "Send reset link"}
          </button>
        </form>
      )}

      <p className="muted" style={{ fontSize: ".8rem", marginTop: 16 }}>
        Prototype note: email delivery is not connected, so the reset link is printed in the server terminal.
      </p>

      <p style={{ textAlign: "center", marginTop: 24, fontSize: ".88rem" }}>
        <Link to="/login" className="link">← Back to sign in</Link>
      </p>
    </AuthLayout>
  );
}