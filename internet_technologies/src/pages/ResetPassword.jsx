import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { AuthLayout } from "../components/Layouts.jsx";
import { Field } from "../components/AuthParts.jsx";
import { resetPassword } from "../.config/api.js";

export default function ResetPassword() {
  // Read the query parameters from the current URL.
  const [params] = useSearchParams();

  // Get the password reset token from the URL.
  // If there is no token, use an empty string instead.
  const token = params.get("token") || "";

  // Store the new password entered by the user.
  const [password, setPassword] = useState("");

  // Store any error message returned during the password reset.
  const [error, setError] = useState("");

  // Track whether the password has been successfully updated.
  const [isDone, setIsDone] = useState(false);

  // Track whether the form is currently being submitted.
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Runs when the user submits the new password.
  async function handleSubmit(e) {
    // Stop the browser from refreshing the page when the form is submitted.
    e.preventDefault();

    // Clear any previous error message.
    setError("");

    // Show that the form is being submitted.
    setIsSubmitting(true);

    try {
      // Send the reset token and new password to the API.
      await resetPassword(token, password);

      // Show the success message after the password has been updated.
      setIsDone(true);
    } catch (err) {
      // Display the error message if the password reset fails.
      setError(err.message);
    } finally {
      // Stop the loading state whether the request succeeds or fails.
      setIsSubmitting(false);
    }
  }

  return (
    // AuthLayout provides the shared design for authentication pages.
    <AuthLayout
      eyebrow="A Fresh Start"
      title={<>Choose a new<br />password.</>}
      text="Pick something you will remember, and you will be back to your plans in no time."
    >
      <h1 className="auth-heading">Reset your password.</h1>

      {/* Show different content depending on the token and reset status. */}
      {!token ? (
        // If the URL does not contain a reset token, ask the user to request a new one.
        <p className="muted auth-sub">
          This reset link is incomplete. <Link to="/forgot-password" className="link">Request a new link</Link>
        </p>
      ) : isDone ? (
        // If the password was updated successfully, show a confirmation and login link.
        <>
          <p className="muted auth-sub">Your password has been updated.</p>
          <Link to="/login" className="btn btn-primary block" style={{ marginTop: 20 }}>Sign in</Link>
        </>
      ) : (
        // Otherwise, display the form for entering a new password.
        <form onSubmit={handleSubmit} style={{ display: "grid", gap: 4, marginTop: 20 }}>
          <Field
            label="New password"
            type="password"
            name="password"
            placeholder="Create a new password"
            value={password}
            // Update the password state whenever the user types.
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={8}
          />

          {/* Explain the password requirements to the user. */}
          <p className="muted" style={{ fontSize: ".8rem" }}>
            Use 8+ characters, with a number and a symbol.
          </p>

          {/* Display the error message only if the reset request fails. */}
          {error && (
            <p role="alert" className="muted">
              {error} <Link to="/forgot-password" className="link">Request a new link</Link>
            </p>
          )}

          {/* Disable the button while the password reset request is processing. */}
          <button className="btn btn-primary block" style={{ marginTop: 16 }} disabled={isSubmitting}>
            {/* Change the button text while the request is being processed. */}
            {isSubmitting ? "Saving..." : "Save new password"}
          </button>
        </form>
      )}

      {/* Provide a link back to the login page. */}
      <p style={{ textAlign: "center", marginTop: 24, fontSize: ".88rem" }}>
        <Link to="/login" className="link">← Back to sign in</Link>
      </p>
    </AuthLayout>
  );
}