
import { useState } from "react";
import { Link } from "react-router-dom";
import { PageHeader } from "../components/Ui.jsx";
import { submitVendorApplication } from "../.config/api.js";
import { categories } from "../data.js";

// Application page where a business can apply to become a market stallholder.
export default function Application() {
  // Store all the information entered into the application form.
  // Each field starts as an empty string, except category,
  // which uses the first category from the categories array.
  const [form, setForm] = useState({
    businessName: "",
    category: categories[0],
    description: "",
    stallNumber: "",
    contactEmail: "",
  });

  // Store an error message if something goes wrong when submitting.
  const [error, setError] = useState("");

  // Track the current stage of the application:
  // "idle" means the form is ready, "sending" means it is being submitted,
  // and "done" means the application was successfully submitted.
  const [status, setStatus] = useState("idle");

  // Runs whenever the user changes a form field.
  function handleChange(e) {
    // Keep the existing form values and update the field that changed.
    // e.target.name identifies the field, and e.target.value is its new value.
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  // Runs when the user submits the application form.
  async function handleSubmit(e) {
    // Stop the browser from refreshing the page when the form is submitted.
    e.preventDefault();

    // Clear any previous error message.
    setError("");

    // Change the status to show that the application is being sent.
    setStatus("sending");

    try {
      // Send the form information to the backend API.
      // await waits for the request to finish.
      await submitVendorApplication(form);

      // If the request succeeds, show the confirmation message.
      setStatus("done");
    } catch (err) {
      // If the request fails, display the error message.
      setError(err.message);

      // Return the status to idle so the user can try again.
      setStatus("idle");
    }
  }

  return (
    <section style={{ maxWidth: 700, margin: "0 auto" }}>
      {/* Display the page title and a short explanation. */}
      <PageHeader
        title="Become a stallholder."
        subtitle="Tell our market team about your business. They will review your application before your listing appears."
      />

      {/* If the application was submitted successfully, show a confirmation.
          Otherwise, display the application form. */}
      {status === "done" ? (
        <div className="card panel">
          <h2>Application received</h2>
          <p className="muted">You can check its status from your visitor dashboard while the market team reviews it.</p>

          {/* Link to the visitor dashboard. */}
          <Link to="/my-visit" className="btn btn-primary">Back to your visit</Link>
        </div>
      ) : (
        // Application form. handleSubmit runs when the user submits it.
        <form className="card panel" onSubmit={handleSubmit} style={{ display: "grid", gap: 14 }}>

          {/* Business name field. */}
          <label className="field">
            <span>Business name</span>
            <input
              className="input"
              name="businessName"
              value={form.businessName}
              onChange={handleChange}
              maxLength="150"
              required
            />
          </label>

          {/* Category field. The options come from the categories array. */}
          <label className="field">
            <span>Category</span>
            <select
              className="input"
              name="category"
              value={form.category}
              onChange={handleChange}
            >
              {/* Create an option for every available category. */}
              {categories.map((c) => <option key={c}>{c}</option>)}
            </select>
          </label>

          {/* Text area where the applicant describes their business. */}
          <label className="field">
            <span>What do you make or sell?</span>
            <textarea
              className="input"
              name="description"
              value={form.description}
              onChange={handleChange}
              rows="5"
              required
            />
          </label>

          {/* Optional field for the applicant's preferred stall number. */}
          <label className="field">
            <span>Preferred stall number (optional)</span>
            <input
              className="input"
              name="stallNumber"
              value={form.stallNumber}
              onChange={handleChange}
              maxLength="10"
            />
          </label>

          {/* Email address used to contact the business. */}
          <label className="field">
            <span>Business contact email</span>
            <input
              className="input"
              type="email"
              name="contactEmail"
              value={form.contactEmail}
              onChange={handleChange}
              required
            />
          </label>

          {/* Only display this section if an error message exists. */}
          {error && (
            <p role="alert" className="muted">
              {error}

              {/* If the error mentions signing in, show a link to the login page. */}
              {error.includes("Sign in") && <Link className="link" to="/login">Sign in</Link>}
            </p>
          )}

          {/* Disable the button while the application is being submitted.
              Change its text to let the user know what is happening. */}
          <button className="btn btn-primary" type="submit" disabled={status === "sending"}>
            {status === "sending" ? "Sending application..." : "Send application"}
          </button>
        </form>
      )}
    </section>
  );
}