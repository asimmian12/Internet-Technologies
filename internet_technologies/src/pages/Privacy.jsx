import { PageHeader } from "../components/Ui.jsx";

// Stores the privacy information displayed on the page.
// Each object contains a section title and its explanation.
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

// Main component for displaying the privacy notice page.
export default function Privacy() {
  return (
    // Keep the privacy notice centred and limit its maximum width.
    <article style={{ maxWidth: 760, margin: "0 auto" }}>

      {/* Display the page title and a short description. */}
      <PageHeader
        title="Privacy notice"
        subtitle="A plain-language summary of data used by this coursework prototype."
      />

      {/* Card containing all the privacy notice sections. */}
      <div className="card panel" style={{ display: "grid", gap: 18 }}>

        {/* Loop through the sections array and display each section. */}
        {sections.map(({ title, text }) => (
          // Use the section title as a unique key for React.
          <section key={title}>
            {/* Display the section heading. */}
            <h2>{title}</h2>

            {/* Display the explanation for that section. */}
            <p className="muted">{text}</p>
          </section>
        ))}
      </div>
    </article>
  );
}