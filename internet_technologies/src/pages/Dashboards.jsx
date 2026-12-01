import { useEffect, useState } from "react";
import { Link, useOutletContext } from "react-router-dom";
import {
  getAnnouncements, getDashboard, getFavourites, getVendorApplications,
  getMyApplication, createAnnouncement, createEvent, updateVendorApplication, updateVendor,
  getMessages, getMessageRecipients, sendMessage,
} from "../.config/api.js";
import { marketImage } from "../data.js";

const EVENT_TYPES = ["Workshops", "Family fun", "Live music"];
const emptyAnnouncement = { title: "", message: "", audience: "all" };
const emptyEvent = { title: "", description: "", date: "", start: "", end: "", place: "", type: "Workshops" };

// Loads data once when the page opens
function useLoad(load) {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [version, setVersion] = useState(0);

  useEffect(() => {
    load().then(setData).catch((err) => setError(err.message));
  }, [version]);

  // Call reload() to fetch the data again, for example after saving a form
  return { data, error, reload: () => setVersion((v) => v + 1) };
}

// Props that connect an input to one field of a form object
function bind(form, setForm, name) {
  return { value: form[name], onChange: (e) => setForm({ ...form, [name]: e.target.value }) };
}

function DashHeader({ eyebrow, title, subtitle, action }) {
  return (
    <div className="row between" style={{ marginBottom: 24, alignItems: "flex-start", flexWrap: "wrap", gap: 12 }}>
      <div>
        <span className="label" style={{ marginBottom: 6, display: "block" }}>{eyebrow}</span>
        <h1 style={{ fontSize: "2rem", marginBottom: 6 }}>{title}</h1>
        <p className="muted" style={{ fontSize: ".88rem" }}>{subtitle}</p>
      </div>
      {action}
    </div>
  );
}

function StatCard({ value, label }) {
  return (
    <div className="card stat-card">
      <span className="stat-value">{value}</span>
      <span className="stat-label">{label}</span>
    </div>
  );
}

function Loading({ error }) {
  return <p role={error ? "alert" : undefined} className="muted">{error || "Loading your dashboard..."}</p>;
}

export function VisitorDashboard() {
  const { user } = useOutletContext();
  const { data, error } = useLoad(() => Promise.all([getFavourites(), getAnnouncements(), getMyApplication()]));

  if (!data) return <Loading error={error} />;
  const [favourites, announcements, application] = data;

  return (
    <>
      <DashHeader
        eyebrow="MY VISIT"
        title="Your festive favourites."
        subtitle={`Welcome back, ${user.name}. Your saved plans are ready.`}
        action={<Link to="/map" className="btn btn-primary">Explore the map ↗</Link>}
      />

      <div className="grid-3" style={{ marginBottom: 24 }}>
        <StatCard value={favourites.vendors.length} label="Favourite vendors" />
        <StatCard value={favourites.events.length} label="Saved events" />
        <StatCard value={announcements.length} label="Market announcements" />
      </div>

      <div className="two-col">
        <section className="card panel" id="favourites">
          <div className="panel-head">
            <h2>Your favourite makers</h2>
            <Link to="/vendors" className="link">Explore makers →</Link>
          </div>
          {favourites.vendors.length
            ? <div className="grid-3">
              {favourites.vendors.map((vendor) => (
                <Link key={vendor.id} to={`/vendors/${vendor.id}`}>
                  <img src={marketImage(vendor.image)} alt="" style={{ width: "100%", height: 90, borderRadius: 10 }} />
                  <strong>{vendor.name}</strong>
                  <small className="muted" style={{ display: "block" }}>Stall {vendor.stall || "to be confirmed"}</small>
                </Link>
              ))}
            </div>
            : <p className="muted">Save a maker from the <Link className="link" to="/vendors">vendor directory</Link> to see them here.</p>}
        </section>

        <section className="card panel" id="saved-events">
          <div className="panel-head">
            <h2>Your saved events</h2>
            <Link to="/events" className="link">Full schedule →</Link>
          </div>
          {favourites.events.length
            ? <ul className="items">
              {favourites.events.map((event) => (
                <li key={event.id}>
                  <div>
                    <strong>{event.title}</strong>
                    <small>{new Date(`${event.date}T00:00:00`).toLocaleDateString()} · {event.start} · {event.place}</small>
                  </div>
                </li>
              ))}
            </ul>
            : <p className="muted">Save an event from the <Link className="link" to="/events">schedule</Link> to add it to your visit.</p>}
        </section>
      </div>

      <section className="card panel" style={{ marginTop: 24 }} id="notifs">
        {application && (
          <div style={{ marginBottom: 20 }}>
            <h2>Stallholder application</h2>
            <p className="muted" style={{ marginTop: 6 }}>{application.businessName} · {application.category} · Status: {application.status}</p>
          </div>
        )}
        <h2 style={{ marginBottom: 12 }}>Market announcements</h2>
        {announcements.length
          ? <ul className="items">
            {announcements.map((item) => (
              <li key={item.id}>
                <div><strong>{item.title}</strong><small>{item.message}</small></div>
                <small>{new Date(item.createdAt).toLocaleDateString()}</small>
              </li>
            ))}
          </ul>
          : <p className="muted">There are no current announcements.</p>}
      </section>
    </>
  );
}

// Private messages between stallholders and organisers
function Messages() {
  const [messages, setMessages] = useState([]);
  const [recipients, setRecipients] = useState([]);
  const [form, setForm] = useState({ recipientId: "", body: "" });
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function loadMessages() {
    try {
      setMessages(await getMessages());
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    loadMessages();
    getMessageRecipients().then(setRecipients).catch((err) => setError(err.message));
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setNotice("");
    try {
      await sendMessage({ recipientId: Number(form.recipientId), body: form.body });
      setForm({ ...form, body: "" });
      setNotice("Message sent.");
      loadMessages();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <section className="card panel" style={{ marginTop: 24 }} id="messages">
      <h2 style={{ marginBottom: 12 }}>Messages</h2>
      {error && <p role="alert" className="muted" style={{ marginBottom: 12 }}>{error}</p>}
      {notice && <p role="status" className="muted" style={{ marginBottom: 12 }}>{notice}</p>}

      <form onSubmit={handleSubmit} style={{ display: "grid", gap: 10, maxWidth: 560 }}>
        <label className="field">
          <span>To</span>
          <select className="input" required {...bind(form, setForm, "recipientId")}>
            <option value="">Choose a person</option>
            {recipients.map((person) => (
              <option key={person.id} value={person.id}>{person.name}</option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>Message</span>
          <textarea className="input" required rows="3" maxLength="2000" {...bind(form, setForm, "body")} />
        </label>
        <button type="submit" className="btn btn-primary" style={{ justifySelf: "start" }}>Send message</button>
      </form>

      <div style={{ display: "grid", gap: 12, marginTop: 20 }}>
        {messages.map((message) => (
          <article key={message.id} style={{ borderTop: "1px solid var(--border)", paddingTop: 12 }}>
            <strong>
              {message.sentByMe ? "To" : "From"} {message.otherName}
              {!message.sentByMe && !message.readAt && " · New"}
            </strong>
            <small className="muted" style={{ display: "block" }}>
              {new Date(message.sentAt).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}
            </small>
            <p className="muted">{message.body}</p>
          </article>
        ))}
        {messages.length === 0 && <p className="muted">No messages yet.</p>}
      </div>
    </section>
  );
}

const SOCIALS = ["instagram", "facebook", "tiktok"];

// Lets a stallholder update their own public profile
function EditProfile({ vendor, onSaved }) {
  const [form, setForm] = useState({
    businessName: vendor.businessName,
    description: vendor.description,
    contactEmail: vendor.contactEmail,
    website: vendor.website || "",
    ...Object.fromEntries(SOCIALS.map((name) => [name, vendor.social?.[name] || ""])),
  });
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setNotice("");

    // Keep only the social links that were filled in
    const social = Object.fromEntries(
      SOCIALS.filter((name) => form[name].trim()).map((name) => [name, form[name].trim()]),
    );

    try {
      await updateVendor(vendor.id, {
        businessName: form.businessName,
        description: form.description,
        contactEmail: form.contactEmail,
        website: form.website,
        social: Object.keys(social).length ? social : null,
      });
      setNotice("Profile updated.");
      onSaved();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <section className="card panel" style={{ marginTop: 24 }} id="profile">
      <h2 style={{ marginBottom: 12 }}>Edit your public profile</h2>
      {error && <p role="alert" className="muted" style={{ marginBottom: 12 }}>{error}</p>}
      {notice && <p role="status" className="muted" style={{ marginBottom: 12 }}>{notice}</p>}

      <form onSubmit={handleSubmit} className="grid-2">
        <label className="field">
          <span>Business name</span>
          <input className="input" required maxLength="150" {...bind(form, setForm, "businessName")} />
        </label>
        <label className="field">
          <span>Contact email</span>
          <input className="input" type="email" required {...bind(form, setForm, "contactEmail")} />
        </label>
        <label className="field" style={{ gridColumn: "1 / -1" }}>
          <span>Description</span>
          <textarea className="input" required rows="4" maxLength="4000" {...bind(form, setForm, "description")} />
        </label>
        <label className="field">
          <span>Website (optional)</span>
          <input className="input" type="url" maxLength="255" placeholder="https://" {...bind(form, setForm, "website")} />
        </label>
        {SOCIALS.map((name) => (
          <label key={name} className="field">
            <span style={{ textTransform: "capitalize" }}>{name} (optional)</span>
            <input className="input" type="url" maxLength="255" placeholder="https://" {...bind(form, setForm, name)} />
          </label>
        ))}
        <button type="submit" className="btn btn-primary" style={{ justifySelf: "start" }}>Save profile</button>
      </form>
    </section>
  );
}

export function StallholderDashboard() {
  const { user } = useOutletContext();
  const { data, error, reload } = useLoad(() => Promise.all([getDashboard(), getMyApplication()]));

  if (!data) return <Loading error={error} />;
  const [{ vendor }, application] = data;

  return (
    <>
      <DashHeader
        eyebrow="STALLHOLDER WORKSPACE"
        title={`Welcome, ${vendor?.businessName || user.name}.`}
        subtitle="Your application and approved business listing."
        action={vendor?.status === "approved" && <Link to={`/vendors/${vendor.id}`} className="btn btn-primary">View public profile ↗</Link>}
      />

      {vendor ? (
        <section className="card panel" id="applications">
          <h2>{vendor.businessName}</h2>
          <p className="muted" style={{ marginTop: 6 }}>Application status: <strong>{vendor.status}</strong></p>
          {vendor.status === "approved"
            ? <div className="grid-3" style={{ marginTop: 20 }}>
              <div className="tile"><strong>{vendor.profileViews}</strong><p className="muted">Profile views</p></div>
              <div className="tile"><strong>{vendor.directionRequests}</strong><p className="muted">Direction requests</p></div>
              <div className="tile"><strong>{vendor.stall || "To be confirmed"}</strong><p className="muted">Stall number</p></div>
            </div>
            : <p className="muted" style={{ marginTop: 12 }}>The market team will review your application. Your business will appear publicly once it is approved.</p>}
        </section>
      ) : (
        <section className="card panel" id="applications">
          <h2>{application ? "Your application" : "Apply to join the market"}</h2>
          <p className="muted" style={{ marginTop: 8 }}>
            {application
              ? `${application.businessName} · ${application.category} · Status: ${application.status}`
              : "Submit your business details for review by the market team."}
          </p>
          {(!application || application.status === "rejected") && (
            <Link to="/apply" className="btn btn-primary" style={{ marginTop: 16 }}>
              {application ? "Submit a new application" : "Start application"}
            </Link>
          )}
        </section>
      )}

      {vendor?.status === "approved" && <EditProfile vendor={vendor} onSaved={reload} />}

      <Messages />
    </>
  );
}

export function OrganiserDashboard() {
  const [data, setData] = useState(null);
  const [announcementForm, setAnnouncementForm] = useState(emptyAnnouncement);
  const [eventForm, setEventForm] = useState(emptyEvent);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const load = () =>
    Promise.all([getDashboard(), getVendorApplications(), getAnnouncements()])
      .then(([summary, applications, announcements]) => setData({ summary, applications, announcements }));

  useEffect(() => {
    load().catch((err) => setError(err.message));
  }, []);

  // Runs an action, shows a message, then refreshes the page data
  async function run(action, message = "") {
    setError("");
    setNotice("");
    try {
      await action();
      setNotice(message);
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  function reviewApplication(id, status) {
    run(() => updateVendorApplication(id, status));
  }

  function publishAnnouncement(e) {
    e.preventDefault();
    run(async () => {
      await createAnnouncement(announcementForm);
      setAnnouncementForm(emptyAnnouncement);
    }, "Announcement published.");
  }

  function addEvent(e) {
    e.preventDefault();
    run(async () => {
      await createEvent(eventForm);
      setEventForm(emptyEvent);
    }, "Event added to the schedule.");
  }

  if (!data) return <Loading error={error} />;
  const { summary, applications, announcements } = data;

  return (
    <>
      <DashHeader
        eyebrow="ORGANISER WORKSPACE"
        title="Market overview."
        subtitle="Review stallholder applications and share updates with visitors."
        action={<Link to="/events" className="btn btn-primary">View schedule →</Link>}
      />
      {error && <p role="alert" className="muted" style={{ marginBottom: 12 }}>{error}</p>}
      {notice && <p role="status" className="muted" style={{ marginBottom: 12 }}>{notice}</p>}

      <div className="grid-3" style={{ marginBottom: 24 }}>
        <StatCard value={summary.counts.applications} label="Pending applications" />
        <StatCard value={summary.counts.approvedVendors} label="Approved vendors" />
        <StatCard value={summary.counts.events} label="Scheduled events" />
      </div>

      <div className="two-col">
        <section className="card panel" id="approvals">
          <h2 style={{ marginBottom: 12 }}>Vendor applications</h2>
          {applications.length
            ? <div style={{ display: "grid", gap: 16 }}>
              {applications.map((application) => (
                <article key={application.id} style={{ borderTop: "1px solid var(--border)", paddingTop: 12 }}>
                  <strong>{application.businessName}</strong>
                  <p className="muted">{application.category} · {application.applicantEmail}</p>
                  <p className="muted" style={{ margin: "6px 0" }}>{application.description}</p>
                  <div className="row">
                    <button className="btn btn-primary" onClick={() => reviewApplication(application.id, "approved")}>Approve</button>
                    <button className="btn btn-light" onClick={() => reviewApplication(application.id, "rejected")}>Reject</button>
                  </div>
                </article>
              ))}
            </div>
            : <p className="muted">There are no pending applications.</p>}
        </section>

        <section className="card panel" id="announcements">
          <h2 style={{ marginBottom: 12 }}>Publish an announcement</h2>
          <form onSubmit={publishAnnouncement} style={{ display: "grid", gap: 12 }}>
            <label className="field">
              <span>Title</span>
              <input className="input" required maxLength="150" {...bind(announcementForm, setAnnouncementForm, "title")} />
            </label>
            <label className="field">
              <span>Message</span>
              <textarea className="input" required maxLength="4000" rows="4" {...bind(announcementForm, setAnnouncementForm, "message")} />
            </label>
            <label className="field">
              <span>Audience</span>
              <select className="input" {...bind(announcementForm, setAnnouncementForm, "audience")}>
                <option value="all">Visitors and stallholders</option>
                <option value="visitors">Visitors</option>
                <option value="stallholders">Stallholders</option>
              </select>
            </label>
            <button type="submit" className="btn btn-primary">Publish announcement</button>
          </form>

          <h3 style={{ margin: "24px 0 8px" }}>Recent announcements</h3>
          {announcements.length
            ? <ul className="items">
              {announcements.slice(0, 5).map((item) => (
                <li key={item.id}><div><strong>{item.title}</strong><small>{item.message}</small></div></li>
              ))}
            </ul>
            : <p className="muted">No announcements yet.</p>}
        </section>
      </div>

      <section className="card panel" style={{ marginTop: 24 }} id="events">
        <h2 style={{ marginBottom: 12 }}>Add an event to the schedule</h2>
        <form onSubmit={addEvent} className="grid-2">
          <label className="field">
            <span>Event name</span>
            <input className="input" required maxLength="150" {...bind(eventForm, setEventForm, "title")} />
          </label>
          <label className="field">
            <span>Category</span>
            <select className="input" {...bind(eventForm, setEventForm, "type")}>
              {EVENT_TYPES.map((type) => <option key={type}>{type}</option>)}
            </select>
          </label>
          <label className="field">
            <span>Date</span>
            <input className="input" type="date" required {...bind(eventForm, setEventForm, "date")} />
          </label>
          <label className="field">
            <span>Venue</span>
            <input className="input" required maxLength="150" {...bind(eventForm, setEventForm, "place")} />
          </label>
          <label className="field">
            <span>Start time</span>
            <input className="input" type="time" required {...bind(eventForm, setEventForm, "start")} />
          </label>
          <label className="field">
            <span>End time (optional)</span>
            <input className="input" type="time" {...bind(eventForm, setEventForm, "end")} />
          </label>
          <label className="field" style={{ gridColumn: "1 / -1" }}>
            <span>Description</span>
            <textarea className="input" required rows="3" maxLength="4000" {...bind(eventForm, setEventForm, "description")} />
          </label>
          <button type="submit" className="btn btn-primary" style={{ justifySelf: "start" }}>Add event</button>
        </form>
      </section>

      <Messages />
    </>
  );
}