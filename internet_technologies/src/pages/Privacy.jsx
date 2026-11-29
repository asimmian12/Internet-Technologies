import { PageHeader } from "../components/Ui.jsx";

const sections = [
  {
    title: "Information stored",
    text: "Accounts store your name, email address, role and a password hash. The application stores saved vendors and events, vendor applications, and feedback you submit. It does not store your plain-text password.",
  },
  {
    title: "How the information is used",
    text: "Account data supports sign-in and role-based pages. Saved items personalise your visit. Applications and feedback support market administration. Approved vendor profiles are public. Vendor profile views and direction requests are recorded as aggregate counts.",
  },
  {
    title: "Cookies and external services",
    text: "The API uses an HTTP-only session cookie. Apple sign-in, email delivery, online payments, weather services and third-party maps are not connected in this prototype.",
  },
  {
    title: "Prototype limitations",
    text: "Self-service data export, deletion and consent-management screens have not been implemented. Do not enter sensitive or real customer information into this coursework prototype. This notice is not a certification of legal compliance.",
  },
];

export default function Privacy() {
  return (
    <article style={{ maxWidth: 760, margin: "0 auto" }}>
      <PageHeader
        title="Privacy notice"
        subtitle="A plain-language summary of data used by this coursework prototype."
      />
      <div className="card panel" style={{ display: "grid", gap: 18 }}>
        {sections.map(({ title, text }) => (
          <section key={title}>
            <h2>{title}</h2>
            <p className="muted">{text}</p>
          </section>
        ))}
      </div>
    </article>
  );
}