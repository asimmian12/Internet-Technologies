import { Link } from "react-router-dom";
import { AuthLayout } from "../components/Layouts.jsx";
import { AppleButton, Field, SwitchLink, useAuthForm } from "../components/AuthParts.jsx";
import { register } from "../.config/api.js";

export default function Register() {
  // Set up the registration form using the shared useAuthForm hook.
  // The first object contains the starting values for each form field.
  // The register function is called when the form is submitted.
  const { form, error, isSubmitting, handleChange, handleSubmit } = useAuthForm(
    { firstName: "", lastName: "", email: "", password: "", acceptedTerms: false },
    register
  );

  return (
    // AuthLayout provides the shared layout and design for authentication pages.
    <AuthLayout
      eyebrow="Make it your market"
      title={<>More wonder.<br />Made personal.</>}
      text="Save the stalls you love. Find your festive favourites. Keep every magical plan in one place."
    >
      {/* Main heading and short introduction to the registration form. */}
      <h1 className="auth-heading">Create your account.</h1>
      <p className="muted auth-sub">A few details. A season of possibilities.</p>

      {/* Display the Apple sign-in button. */}
      <AppleButton />

      {/* Separates the Apple button from the email registration option. */}
      <div className="auth-divider">or register with email</div>

      {/* handleSubmit manages what happens when the user submits the form. */}
      <form onSubmit={handleSubmit} style={{ display: "grid", gap: 4 }}>
        {/* Place the first name and last name fields next to each other. */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <Field
            label="First name"
            name="firstName"
            placeholder="Asim"
            maxLength={100}
            value={form.firstName}
            onChange={handleChange}
            required
          />
          <Field
            label="Last name"
            name="lastName"
            placeholder="Mian"
            maxLength={100}
            value={form.lastName}
            onChange={handleChange}
            required
          />
        </div>

        {/* Email field. The email type allows the browser to check the format. */}
        <Field
          label="Email address"
          type="email"
          name="email"
          placeholder="asim.mian1234@gmail.com"
          value={form.email}
          onChange={handleChange}
          required
        />

        {/* Password field. The browser hides the characters as the user types. */}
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

        {/* Show the user the password requirements. */}
        <p className="muted" style={{ fontSize: ".8rem" }}>
          Use 8+ characters, with a number and a symbol.
        </p>

        {/* Checkbox for agreeing to the terms and privacy notice. */}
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
            {/* Link takes the user to the privacy notice page. */}
            <Link to="/privacy" className="link">Privacy Notice</Link>.
          </span>
        </label>

        {/* Only display the error message if an error exists. */}
        {error && <p role="alert" className="muted">{error}</p>}

        {/* Disable the button while the registration request is being processed. */}
        <button className="btn btn-primary block" style={{ marginTop: 18 }} disabled={isSubmitting}>
          {/* Change the button text while the form is being submitted. */}
          {isSubmitting ? "Creating account..." : "Create account"}
        </button>
      </form>

      {/* Link to the login page for users who already have an account. */}
      <SwitchLink text="Already have an account?" to="/login">Sign in</SwitchLink>
    </AuthLayout>
  );
}