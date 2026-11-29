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
  const [status, setStatus] = useState("idle"); // idle, sending or done

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setStatus("sending");

    try {
      await submitVendorApplication(form);
      setStatus("done");
    } catch (err) {
      setError(err.message);
      setStatus("idle");
    }
  }

  return (
    <section style={{ maxWidth: 700, margin: "0 auto" }}>
      <PageHeader
        title="Become a stallholder."
        subtitle="Tell our market team about your business. They will review your application before your listing appears."
      />

      {status === "done" ? (
        <div className="card panel">
          <h2>Application received</h2>
          <p className="muted">You can check its status from your visitor dashboard while the market team reviews it.</p>
          <Link to="/my-visit" className="btn btn-primary">Back to your visit</Link>
        </div>
      ) : (
        <form className="card panel" onSubmit={handleSubmit} style={{ display: "grid", gap: 14 }}>
          <label className="field">
            <span>Business name</span>
            <input className="input" name="businessName" value={form.businessName} onChange={handleChange} maxLength="150" required />
          </label>

          <label className="field">
            <span>Category</span>
            <select className="input" name="category" value={form.category} onChange={handleChange}>
              {categories.map((c) => <option key={c}>{c}</option>)}
            </select>
          </label>

          <label className="field">
            <span>What do you make or sell?</span>
            <textarea className="input" name="description" value={form.description} onChange={handleChange} rows="5" required />
          </label>

          <label className="field">
            <span>Preferred stall number (optional)</span>
            <input className="input" name="stallNumber" value={form.stallNumber} onChange={handleChange} maxLength="10" />
          </label>

          <label className="field">
            <span>Business contact email</span>
            <input className="input" type="email" name="contactEmail" value={form.contactEmail} onChange={handleChange} required />
          </label>

          {error && (
            <p role="alert" className="muted">
              {error} {error.includes("Sign in") && <Link className="link" to="/login">Sign in</Link>}
            </p>
          )}

          <button className="btn btn-primary" type="submit" disabled={status === "sending"}>
            {status === "sending" ? "Sending application..." : "Send application"}
          </button>
        </form>
      )}
    </section>
  );
}