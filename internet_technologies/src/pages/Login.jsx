import { Link } from "react-router-dom";
import { AuthLayout } from "../components/Layouts.jsx";
import { AppleButton, Field, SwitchLink, useAuthForm } from "../components/AuthParts.jsx";
import { login } from "../.config/api.js";

// Displays the login page where visitors can sign in to their account.
export default function Login() {
  // useAuthForm manages the form values, errors and submission process.
  // The first argument contains the starting values for the form.
  // The second argument is the login API function.
  const { form, error, isSubmitting, handleChange, handleSubmit } = useAuthForm(
    { email: "", password: "", rememberMe: true },
    login
  );

  return (
    // Provides the shared layout and styling used by authentication pages.
    <AuthLayout
      eyebrow="Your Christmas, Together"
      title={<>Welcome back<br />to the magic.</>}
      text="Your favourite makers, memorable moments and a market day that feels like you."
    >
      {/* Main heading and introduction to the login page. */}
      <h1 className="auth-heading">Welcome back.</h1>
      <p className="muted auth-sub">Sign in to make the most of your visit.</p>

      {/* Displays the Apple sign-in button. */}
      <AppleButton />

      {/* Separates the Apple sign-in option from the email login form. */}
      <div className="auth-divider">or sign in with email</div>

      {/* Runs handleSubmit when the user submits the login form. */}
      <form onSubmit={handleSubmit} style={{ display: "grid", gap: 4 }}>
        {/* Email field: its value comes from the form state. */}
        <Field
          label="Email address"
          type="email"
          name="email"
          placeholder="asim.mian1234@gmail.com"
          value={form.email}
          onChange={handleChange}
          required
        />

        {/* Password field: the password is hidden as the user types. */}
        <Field
          label="Password"
          type="password"
          name="password"
          placeholder="Enter your password"
          value={form.password}
          onChange={handleChange}
          required
        />

        {/* Contains the Remember me checkbox and Forgot password link. */}
        <div className="row between" style={{ marginTop: 14 }}>
          <label className="check-row">
            {/* The checkbox uses the rememberMe value stored in the form state. */}
            <input type="checkbox" name="rememberMe" checked={form.rememberMe} onChange={handleChange} />
            <span>Remember me</span>
          </label>

          {/* Takes the user to the password reset page. */}
          <Link to="/forgot-password" className="link" style={{ fontSize: ".88rem" }}>
            Forgot password?
          </Link>
        </div>

        {/* Display an error message if the login request fails. */}
        {error && <p role="alert" className="muted">{error}</p>}

        {/* Disable the button while the login request is being processed. */}
        <button className="btn btn-primary block" style={{ marginTop: 20 }} disabled={isSubmitting}>
          {/* Change the button text while the login request is running. */}
          {isSubmitting ? "Signing in..." : "Sign in"}
        </button>
      </form>

      {/* Links for visitors who need to create an account or access organiser login. */}
      <SwitchLink text="New to the market?" to="/register">Create an account</SwitchLink>
      <SwitchLink text="Here to manage the market?" to="/organiser">Organiser sign in →</SwitchLink>
    </AuthLayout>
  );
}