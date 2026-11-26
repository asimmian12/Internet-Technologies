import { useEffect, useState } from "react";
import { Link, useOutletContext } from "react-router-dom";
import { getAnnouncements, getDashboard, getFavourites, getVendorApplications, getMyApplication, createAnnouncement, createEvent, updateVendorApplication } from "../.config/api.js";
import { marketImage } from "../data.js";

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

function Loading({ error }) {
  return <p role={error ? "alert" : undefined} className="muted">{error || "Loading your dashboard..."}</p>;
}

function getOrganiserData() {
  return Promise.all([
    getDashboard(),
    getVendorApplications(),
    getAnnouncements(),
  ]);
}

export function VisitorDashboard() {
  const { user } = useOutletContext();
  const [favourites, setFavourites] = useState(null);
  const [announcements, setAnnouncements] = useState([]);
  const [application, setApplication] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([getFavourites(), getAnnouncements(), getMyApplication()])
      .then(([saved, notices, latestApplication]) => {
        setFavourites(saved);
        setAnnouncements(notices);
        setApplication(latestApplication);
      })
      .catch((requestError) => setError(requestError.message));
  }, []);

  if (!favourites) return <Loading error={error} />;

  return (
    <>
      <DashHeader
        eyebrow="MY VISIT"
        title="Your festive favourites."
        subtitle={`Welcome back, ${user.name}. Your saved plans are ready.`}
        action={<Link to="/map" className="btn btn-primary">Explore the map ↗</Link>}
      />

      <div className="grid-3" style={{ marginBottom: 24 }}>
        <div className="card stat-card"><span className="stat-value">{favourites.vendors.length}</span><span className="stat-label">Favourite vendors</span></div>
        <div className="card stat-card"><span className="stat-value">{favourites.events.length}</span><span className="stat-label">Saved events</span></div>
        <div className="card stat-card"><span className="stat-value">{announcements.length}</span><span className="stat-label">Market announcements</span></div>
      </div>

      <div className="two-col">
        <section className="card panel">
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

        <section className="card panel">
          <div className="panel-head"><h2>Your saved events</h2><Link to="/events" className="link">Full schedule →</Link></div>
          {favourites.events.length
            ? <ul className="items">
              {favourites.events.map((event) => (
                <li key={event.id}>
                  <div><strong>{event.title}</strong><small>{new Date(`${event.date}T00:00:00`).toLocaleDateString()} · {event.start} · {event.place}</small></div>
                </li>
              ))}
            </ul>
            : <p className="muted">Save an event from the <Link className="link" to="/events">schedule</Link> to add it to your visit.</p>}
        </section>
      </div>

      <section className="card panel" style={{ marginTop: 24 }}>
        {application && (
          <div style={{ marginBottom: 20 }}>
            <h2>Stallholder application</h2>
            <p className="muted" style={{ marginTop: 6 }}>{application.businessName} · {application.category} · Status: {application.status}</p>
          </div>
        )}
        <h2 style={{ marginBottom: 12 }}>Market announcements</h2>
        {announcements.length
          ? <ul className="items">{announcements.map((item) => <li key={item.id}><div><strong>{item.title}</strong><small>{item.message}</small></div><small>{new Date(item.createdAt).toLocaleDateString()}</small></li>)}</ul>
          : <p className="muted">There are no current announcements.</p>}
      </section>
    </>
  );
}

export function StallholderDashboard() {
  const { user } = useOutletContext();
  const [dashboard, setDashboard] = useState(null);
  const [application, setApplication] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([getDashboard(), getMyApplication()])
      .then(([summary, latestApplication]) => {
        setDashboard(summary);
        setApplication(latestApplication);
      })
      .catch((requestError) => setError(requestError.message));
  }, []);

  if (!dashboard) return <Loading error={error} />;
  const vendor = dashboard.vendor;

  return (
    <>
      <DashHeader
        eyebrow="STALLHOLDER WORKSPACE"
        title={`Welcome, ${vendor?.businessName || user.name}.`}
        subtitle="Your application and approved business listing."
        action={vendor?.status === "approved" && <Link to={`/vendors/${vendor.id}`} className="btn btn-primary">View public profile ↗</Link>}
      />
      {error && <p role="alert" className="muted" style={{ marginBottom: 16 }}>{error}</p>}
      {vendor ? (
        <section className="card panel">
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
        <section className="card panel">
          <h2>{application ? "Your application" : "Apply to join the market"}</h2>
          {application
            ? <p className="muted" style={{ marginTop: 8 }}>{application.businessName} · {application.category} · Status: {application.status}</p>
            : <p className="muted" style={{ marginTop: 8 }}>Submit your business details for review by the market team.</p>}
          {!application && <Link to="/apply" className="btn btn-primary" style={{ marginTop: 16 }}>Start application</Link>}
          {application?.status === "rejected" && <Link to="/apply" className="btn btn-primary" style={{ marginTop: 16 }}>Submit a new application</Link>}
        </section>
      )}
    </>
  );
}

export function OrganiserDashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [applications, setApplications] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [form, setForm] = useState({ title: "", message: "", audience: "all" });
  const [eventForm, setEventForm] = useState({
    title: "", description: "", date: "", start: "", end: "", place: "", type: "Workshops",
  });
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  function setOrganiserData([summary, pending, notices]) {
    setDashboard(summary);
    setApplications(pending);
    setAnnouncements(notices);
  }

  async function loadDashboard() {
    setOrganiserData(await getOrganiserData());
  }

  useEffect(() => {
    let active = true;
    getOrganiserData()
      .then((data) => {
        if (active) setOrganiserData(data);
      })
      .catch((requestError) => {
        if (active) setError(requestError.message);
      });

    return () => { active = false; };
  }, []);

  async function reviewApplication(id, status) {
    setError("");
    try {
      await updateVendorApplication(id, status);
      await loadDashboard();
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  async function publishAnnouncement(event) {
    event.preventDefault();
    setError("");
    setNotice("");
    try {
      await createAnnouncement(form);
      setForm({ title: "", message: "", audience: "all" });
      setNotice("Announcement published.");
      await loadDashboard();
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  async function addEvent(event) {
    event.preventDefault();
    setError("");
    setNotice("");
    try {
      await createEvent(eventForm);
      setEventForm({ title: "", description: "", date: "", start: "", end: "", place: "", type: "Workshops" });
      setNotice("Event added to the schedule.");
      await loadDashboard();
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  if (!dashboard) return <Loading error={error} />;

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
        <div className="card stat-card"><span className="stat-value">{dashboard.counts.applications}</span><span className="stat-label">Pending applications</span></div>
        <div className="card stat-card"><span className="stat-value">{dashboard.counts.approvedVendors}</span><span className="stat-label">Approved vendors</span></div>
        <div className="card stat-card"><span className="stat-value">{dashboard.counts.events}</span><span className="stat-label">Scheduled events</span></div>
      </div>

      <div className="two-col">
        <section className="card panel">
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

        <section className="card panel">
          <div id="announcements">
          <h2 style={{ marginBottom: 12 }}>Publish an announcement</h2>
          <form onSubmit={publishAnnouncement} style={{ display: "grid", gap: 12 }}>
            <label className="field"><span>Title</span><input className="input" required maxLength="200" value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} /></label>
            <label className="field"><span>Message</span><textarea className="input" required maxLength="4000" rows="4" value={form.message} onChange={(event) => setForm({ ...form, message: event.target.value })} /></label>
            <label className="field">
              <span>Audience</span>
              <select className="input" value={form.audience} onChange={(event) => setForm({ ...form, audience: event.target.value })}>
                <option value="all">Visitors and stallholders</option>
                <option value="visitor">Visitors</option>
                <option value="stallholder">Stallholders</option>
              </select>
            </label>
            <button type="submit" className="btn btn-primary">Publish announcement</button>
          </form>
          <h3 style={{ margin: "24px 0 8px" }}>Recent announcements</h3>
          {announcements.length
            ? <ul className="items">{announcements.slice(0, 5).map((item) => <li key={item.id}><div><strong>{item.title}</strong><small>{item.message}</small></div></li>)}</ul>
            : <p className="muted">No announcements yet.</p>}
          </div>
        </section>
      </div>

      <section className="card panel" style={{ marginTop: 24 }} id="events">
        <h2 style={{ marginBottom: 12 }}>Add an event to the schedule</h2>
        <form onSubmit={addEvent} className="grid-2">
          <label className="field"><span>Event name</span><input className="input" required maxLength="150" value={eventForm.title} onChange={(event) => setEventForm({ ...eventForm, title: event.target.value })} /></label>
          <label className="field"><span>Category</span><select className="input" value={eventForm.type} onChange={(event) => setEventForm({ ...eventForm, type: event.target.value })}>{["Workshops", "Family fun", "Live music", "Food & drink"].map((type) => <option key={type}>{type}</option>)}</select></label>
          <label className="field"><span>Date</span><input className="input" type="date" required value={eventForm.date} onChange={(event) => setEventForm({ ...eventForm, date: event.target.value })} /></label>
          <label className="field"><span>Venue</span><input className="input" required maxLength="150" value={eventForm.place} onChange={(event) => setEventForm({ ...eventForm, place: event.target.value })} /></label>
          <label className="field"><span>Start time</span><input className="input" type="time" required value={eventForm.start} onChange={(event) => setEventForm({ ...eventForm, start: event.target.value })} /></label>
          <label className="field"><span>End time (optional)</span><input className="input" type="time" value={eventForm.end} onChange={(event) => setEventForm({ ...eventForm, end: event.target.value })} /></label>
          <label className="field" style={{ gridColumn: "1 / -1" }}><span>Description</span><textarea className="input" rows="3" maxLength="4000" value={eventForm.description} onChange={(event) => setEventForm({ ...eventForm, description: event.target.value })} /></label>
          <button type="submit" className="btn btn-primary" style={{ justifySelf: "start" }}>Add event</button>
        </form>
      </section>
    </>
  );
}
