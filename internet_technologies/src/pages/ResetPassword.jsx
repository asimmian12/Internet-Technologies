import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { AuthLayout } from "../components/Layouts.jsx";
import { Field } from "../components/AuthParts.jsx";
import { resetPassword } from "../.config/api.js";

export default function ResetPassword() {
  const [params] = useSearchParams();
  const token = params.get("token") || "";

  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isDone, setIsDone] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      await resetPassword(token, password);
      setIsDone(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AuthLayout
      eyebrow="A Fresh Start"
      title={<>Choose a new<br />password.</>}
      text="Pick something you will remember, and you will be back to your plans in no time."
    >
      <h1 className="auth-heading">Reset your password.</h1>

      {!token ? (
        <p className="muted auth-sub">
          This reset link is incomplete. <Link to="/forgot-password" className="link">Request a new link</Link>
        </p>
      ) : isDone ? (
        <>
          <p className="muted auth-sub">Your password has been updated.</p>
          <Link to="/login" className="btn btn-primary block" style={{ marginTop: 20 }}>Sign in</Link>
        </>
      ) : (
        <form onSubmit={handleSubmit} style={{ display: "grid", gap: 4, marginTop: 20 }}>
          <Field
            label="New password"
            type="password"
            name="password"
            placeholder="Create a new password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={8}
          />
          <p className="muted" style={{ fontSize: ".8rem" }}>
            Use 8+ characters, with a number and a symbol.
          </p>
          {error && (
            <p role="alert" className="muted">
              {error} <Link to="/forgot-password" className="link">Request a new link</Link>
            </p>
          )}
          <button className="btn btn-primary block" style={{ marginTop: 16 }} disabled={isSubmitting}>
            {isSubmitting ? "Saving..." : "Save new password"}
          </button>
        </form>
      )}

      <p style={{ textAlign: "center", marginTop: 24, fontSize: ".88rem" }}>
        <Link to="/login" className="link">← Back to sign in</Link>
      </p>
    </AuthLayout>
  );
}