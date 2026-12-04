import { useState } from "react";
import { Link } from "react-router-dom";
import { AuthLayout } from "../components/Layouts.jsx";
import { Field } from "../components/AuthParts.jsx";
import { forgotPassword } from "../.config/api.js";

// Displays the page where users can request a password reset link.
export default function ForgotPassword() {
  // Stores the email address entered by the user.
  const [email, setEmail] = useState("");

  // Stores the success message returned by the API.
  const [message, setMessage] = useState("");

  // Stores any error message if the password reset request fails.
  const [error, setError] = useState("");

  // Tracks whether the form is currently being submitted.
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Runs when the user submits the forgot password form.
  async function handleSubmit(e) {
    // Prevent the browser from refreshing the page when the form is submitted.
    e.preventDefault();

    // Clear any previous error message.
    setError("");

    // Show that the request is being processed.
    setIsSubmitting(true);

    try {
      // Send the email address to the API and wait for its response.
      const result = await forgotPassword(email);

      // Display the success message returned by the API.
      setMessage(result.message);
    } catch (err) {
      // Display the error message if the request fails.
      setError(err.message);
    } finally {
      // Stop the loading state whether the request succeeds or fails.
      setIsSubmitting(false);
    }
  }

  return (
    // Provides the shared layout and styling for authentication pages.
    <AuthLayout
      eyebrow="A LITTLE HELPING HAND"
      title={<>Let's get you<br />back in.</>}
      text="The best moments are still waiting. We'll help you pick up where you left off."
    >
      {/* Main heading and instructions for resetting a password. */}
      <h1 className="auth-heading">Forgot your password?</h1>
      <p className="muted auth-sub">
        Enter the email address on your account and we'll send a link to choose a new password.
        The link works once and expires after one hour.
      </p>

      {/* Show the success message if the API request was successful. */}
      {message ? (
        <div style={{ background: "var(--mint)", borderRadius: 14, padding: "16px 18px", marginTop: 20 }}>
          <strong style={{ display: "block", fontSize: ".9rem", marginBottom: 4 }}>Check your email</strong>
          <small className="muted">{message}</small>
        </div>
      ) : (
        // Otherwise, display the form so the user can enter their email address.
        <form onSubmit={handleSubmit} style={{ display: "grid", gap: 4, marginTop: 20 }}>
          <Field
            label="Email address"
            type="email"
            name="email"
            placeholder="asim.mian1234@gmail.com"
            value={email}
            // Update the email state whenever the user types.
            onChange={(e) => setEmail(e.target.value)}
            // Make sure the user enters an email address before submitting.
            required
          />

          {/* Display an error message if the password reset request fails. */}
          {error && <p role="alert" className="muted">{error}</p>}

          {/* Disable the button while the request is being processed. */}
          <button className="btn btn-primary block" style={{ marginTop: 16 }} disabled={isSubmitting}>
            {/* Change the button text while the request is being sent. */}
            {isSubmitting ? "Sending..." : "Send reset link"}
          </button>
        </form>
      )}

      {/* Explain how password reset works in the current prototype. */}
      <p className="muted" style={{ fontSize: ".8rem", marginTop: 16 }}>
        Prototype note: email delivery is not connected, so the reset link is printed in the server terminal.
      </p>

      {/* Provide a link for users who want to return to the sign-in page. */}
      <p style={{ textAlign: "center", marginTop: 24, fontSize: ".88rem" }}>
        <Link to="/login" className="link">← Back to sign in</Link>
      </p>
    </AuthLayout>
  );
}