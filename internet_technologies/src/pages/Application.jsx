import { useState } from "react";
import { Link } from "react-router-dom";
import { PageHeader } from "../components/Ui.jsx";
import { submitVendorApplication } from "../.config/api.js";
import { categories } from "../data.js";

export default function Application() {
  const [form, setForm] = useState({
    businessName: "",
    category: categories[0],
    description: "",
    stallNumber: "",
    contactEmail: "",
  });
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);
    try {
      await submitVendorApplication(form);
      setSubmitted(true);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section style={{ maxWidth: 700, margin: "0 auto" }}>
      <PageHeader
        title="Become a stallholder."
        subtitle="Tell our market team about your business. They will review your application before your listing appears."
      />
      {submitted ? (
        <div className="card panel">
          <h2>Application received</h2>
          <p className="muted" style={{ marginTop: 8 }}>You can check its status from your visitor dashboard while the market team reviews it.</p>
          <Link to="/my-visit" className="btn btn-primary" style={{ marginTop: 18 }}>Back to your visit</Link>
        </div>
      ) : (
        <form className="card panel" onSubmit={handleSubmit} style={{ display: "grid", gap: 14 }}>
          <label className="field">
            <span>Business name</span>
            <input className="input" required maxLength="150" value={form.businessName} onChange={(event) => update("businessName", event.target.value)} />
          </label>
          <label className="field">
            <span>Category</span>
            <select className="input" value={form.category} onChange={(event) => update("category", event.target.value)}>
              {categories.map((category) => <option key={category}>{category}</option>)}
            </select>
          </label>
          <label className="field">
            <span>What do you make or sell?</span>
            <textarea className="input" required maxLength="4000" rows="5" value={form.description} onChange={(event) => update("description", event.target.value)} />
          </label>
          <label className="field">
            <span>Preferred stall number (optional)</span>
            <input className="input" maxLength="50" value={form.stallNumber} onChange={(event) => update("stallNumber", event.target.value)} />
          </label>
          <label className="field">
            <span>Business contact email (optional)</span>
            <input className="input" type="email" value={form.contactEmail} onChange={(event) => update("contactEmail", event.target.value)} />
          </label>
          {error && <p role="alert" className="muted">{error} {error.includes("Sign in") && <Link className="link" to="/login">Sign in</Link>}</p>}
          <button className="btn btn-primary" type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Sending application..." : "Send application"}
          </button>
        </form>
      )}
    </section>
  );
}
