import { PageHeader } from "../components/Ui.jsx";

export default function Privacy() {
  return (
    <article style={{ maxWidth: 760, margin: "0 auto" }}>
      <PageHeader
        title="Privacy notice"
        subtitle="A plain-language summary of data used by this coursework prototype."
      />
      <div className="card panel" style={{ display: "grid", gap: 18 }}>
        <section>
          <h2>Information stored</h2>
          <p className="muted">Accounts store your name, email address, role and a password hash. The application stores saved vendors and events, vendor applications, and feedback you submit. It does not store your plain-text password.</p>
        </section>
        <section>
          <h2>How the information is used</h2>
          <p className="muted">Account data supports sign-in and role-based pages. Saved items personalise your visit. Applications and feedback support market administration. Approved vendor profiles are public. Vendor profile views and direction requests are recorded as aggregate counts.</p>
        </section>
        <section>
          <h2>Cookies and external services</h2>
          <p className="muted">The API uses an HTTP-only session cookie. Apple sign-in, email delivery, online payments, weather services and third-party maps are not connected in this prototype.</p>
        </section>
        <section>
          <h2>Prototype limitations</h2>
          <p className="muted">Self-service data export, deletion and consent-management screens have not been implemented. Do not enter sensitive or real customer information into this coursework prototype. This notice is not a certification of legal compliance.</p>
        </section>
      </div>
    </article>
  );
}
