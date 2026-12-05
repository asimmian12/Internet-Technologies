import { useEffect, useState } from "react";
import { Link, useOutletContext } from "react-router-dom";

// Import functions that communicate with the backend API.
import {
  getAnnouncements, getDashboard, getFavourites, getVendorApplications,
  getMyApplication, createAnnouncement, createEvent, updateVendorApplication, updateVendor,
  getMessages, getMessageRecipients, sendMessage,
} from "../.config/api.js";

// Import a function that provides the correct image for a market vendor.
import { marketImage } from "../data.js";

// Categories that organisers can choose when adding an event.
const EVENT_TYPES = ["Workshops", "Family fun", "Live music"];

// Starting values for the announcement form.
const emptyAnnouncement = { title: "", message: "", audience: "all" };

// Starting values for the event form.
const emptyEvent = { title: "", description: "", date: "", start: "", end: "", place: "", type: "Workshops" };

// Loads data once when the page opens.
function useLoad(load) {
  // Stores the data returned by the API.
  const [data, setData] = useState(null);

  // Stores an error message if something goes wrong.
  const [error, setError] = useState("");

  // Changing version causes the useEffect to run again.
  const [version, setVersion] = useState(0);

  useEffect(() => {
    // Run the supplied loading function and save the returned data.
    // If the request fails, save the error message instead.
    load().then(setData).catch((err) => setError(err.message));
  }, [version]);

  // Call reload() to fetch the data again
  return { data, error, reload: () => setVersion((v) => v + 1) };
}

// Props that connect an input to one field of a form object.
function bind(form, setForm, name) {
  return {
    // Get the current value for the selected form field.
    value: form[name],

    // Update that field when the user types or selects a value.
    // The spread operator keeps the other form values unchanged.
    onChange: (e) => setForm({ ...form, [name]: e.target.value })
  };
}

// Reusable heading displayed at the top of each dashboard.
function DashHeader({ eyebrow, title, subtitle, action }) {
  return (
    <div className="row between" style={{ marginBottom: 24, alignItems: "flex-start", flexWrap: "wrap", gap: 12 }}>
      <div>
        <span className="label" style={{ marginBottom: 6, display: "block" }}>{eyebrow}</span>
        <h1 style={{ fontSize: "2rem", marginBottom: 6 }}>{title}</h1>
        <p className="muted" style={{ fontSize: ".88rem" }}>{subtitle}</p>
      </div>

      {/* Displays an optional button or link passed into the component. */}
      {action}
    </div>
  );
}

// Reusable card for displaying a dashboard statistic.
function StatCard({ value, label }) {
  return (
    <div className="card stat-card">
      <span className="stat-value">{value}</span>
      <span className="stat-label">{label}</span>
    </div>
  );
}

// Displays a loading message or an error if the data cannot be loaded.
function Loading({ error }) {
  return <p role={error ? "alert" : undefined} className="muted">{error || "Loading your dashboard..."}</p>;
}


// Displays the weather at Paisley Christmas Market.
function WeatherCard() {
  const [weather, setWeather] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const url = "https://api.open-meteo.com/v1/forecast?latitude=55.8456&longitude=-4.4239&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=Europe%2FLondon&forecast_days=3";

    fetch(url)
      .then((response) => {
        if (!response.ok) throw new Error("Weather information is unavailable.");
        return response.json();
      })
      .then(setWeather)
      .catch((err) => setError(err.message));
  }, []);

  const descriptions = {
    0: "Clear sky",
    1: "Mainly clear",
    2: "Partly cloudy",
    3: "Overcast",
    45: "Fog",
    48: "Depositing rime fog",
    51: "Light drizzle",
    53: "Drizzle",
    55: "Heavy drizzle",
    56: "Freezing drizzle",
    57: "Heavy freezing drizzle",
    61: "Light rain",
    63: "Rain",
    65: "Heavy rain",
    66: "Freezing rain",
    67: "Heavy freezing rain",
    71: "Light snow",
    73: "Snow",
    75: "Heavy snow",
    77: "Snow grains",
    80: "Light rain showers",
    81: "Rain showers",
    82: "Heavy rain showers",
    85: "Snow showers",
    86: "Heavy snow showers",
    95: "Thunderstorm",
    96: "Thunderstorm with hail",
    99: "Heavy thunderstorm with hail",
  };

  if (error) return <p role="alert" className="muted">{error}</p>;
  if (!weather) return <p className="muted">Loading Paisley weather...</p>;

  const current = weather.current;
  const daily = weather.daily;

  return (
    <section className="card panel" style={{ marginBottom: 24 }}>
      <div className="panel-head">
        <div>
          <h2>Paisley weather</h2>
          <p className="muted">Weather at the Christmas Market</p>
        </div>
        <span style={{ fontSize: "1.8rem" }}>🌤️</span>
      </div>

      <div className="grid-3" style={{ margin: "20px 0" }}>
        <div className="tile">
          <strong>{Math.round(current.temperature_2m)}°C</strong>
          <span className="muted">Current temperature</span>
        </div>

        <div className="tile">
          <strong>{Math.round(current.apparent_temperature)}°C</strong>
          <span className="muted">Feels like</span>
        </div>

        <div className="tile">
          <strong>{Math.round(current.wind_speed_10m)} km/h</strong>
          <span className="muted">Wind speed</span>
        </div>
      </div>

      <p style={{ marginBottom: 16 }}>
        <strong>{descriptions[current.weather_code] || "Weather conditions"}</strong>
        {" · "}
        Humidity: {current.relative_humidity_2m}%
        {" · "}
        Rain: {current.precipitation} mm
      </p>

      <h3 style={{ marginBottom: 12 }}>Three-day forecast</h3>

      <div className="grid-3">
        {daily.time.map((day, index) => (
          <div className="tile" key={day}>
            <strong>
              {index === 0
                ? "Today"
                : new Date(`${day}T12:00:00`).toLocaleDateString("en-GB", {
                    weekday: "short",
                  })}
            </strong>

            <p style={{ margin: "8px 0" }}>
              {descriptions[daily.weather_code[index]] || "Conditions unavailable"}
            </p>

            <strong>
              {Math.round(daily.temperature_2m_max[index])}° /
              {" "}
              {Math.round(daily.temperature_2m_min[index])}°
            </strong>

            <small className="muted" style={{ display: "block", marginTop: 6 }}>
              Rain chance: {daily.precipitation_probability_max[index] ?? "N/A"}%
            </small>
          </div>
        ))}
      </div>

      <small className="muted" style={{ display: "block", marginTop: 16 }}>
        Weather data provided by{" "}
        <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">
          Open-Meteo
        </a>
      </small>
    </section>
  );
}

// Dashboard displayed to visitors.
export function VisitorDashboard() {
  // Get the logged-in user's details from the parent route.
  const { user } = useOutletContext();

  // Load the visitor's favourites, announcements and application together.
  const { data, error } = useLoad(() => Promise.all([getFavourites(), getAnnouncements(), getMyApplication()]));

  // Show the loading message until the data has been received.
  if (!data) return <Loading error={error} />;

  // Separate the three results returned by Promise.all().
  const [favourites, announcements, application] = data;

  return (
    <>
      {/* Display the visitor's dashboard heading and map link. */}
      <DashHeader
        eyebrow="MY VISIT"
        title="Your festive favourites."
        subtitle={`Welcome back, ${user.name}. Your saved plans are ready.`}
        action={<Link to="/map" className="btn btn-primary">Explore the map ↗</Link>}
      />

      {/* Show three statistics about the visitor's saved information. */}
      <div className="grid-3" style={{ marginBottom: 24 }}>
        <StatCard value={favourites.vendors.length} label="Favourite vendors" />
        <StatCard value={favourites.events.length} label="Saved events" />
        <StatCard value={announcements.length} label="Market announcements" />
      </div>

      {/* Weather API */}
      {/* Display the weather information. */}
      <WeatherCard />

      <div className="two-col">
        {/* Display the vendors that the visitor has saved as favourites. */}
        <section className="card panel" id="favourites">
          <div className="panel-head">
            <h2>Your favourite makers</h2>
            <Link to="/vendors" className="link">Explore makers →</Link>
          </div>

          {/* Check whether the visitor has saved any vendors. */}
          {favourites.vendors.length
            ? <div className="grid-3">
              {/* Loop through the saved vendors and display each one. */}
              {favourites.vendors.map((vendor) => (
                <Link key={vendor.id} to={`/vendors/${vendor.id}`}>
                  <img src={marketImage(vendor.image)} alt="" style={{ width: "100%", height: 90, borderRadius: 10 }} />
                  <strong>{vendor.name}</strong>
                  <small className="muted" style={{ display: "block" }}>Stall {vendor.stall || "to be confirmed"}</small>
                </Link>
              ))}
            </div>
            // Show this message if the visitor has not saved any vendors.
            : <p className="muted">Save a maker from the <Link className="link" to="/vendors">vendor directory</Link> to see them here.</p>}
        </section>

        {/* Display the events that the visitor has saved. */}
        <section className="card panel" id="saved-events">
          <div className="panel-head">
            <h2>Your saved events</h2>
            <Link to="/events" className="link">Full schedule →</Link>
          </div>

          {/* Display the saved events if there are any. */}
          {favourites.events.length
            ? <ul className="items">
              {favourites.events.map((event) => (
                <li key={event.id}>
                  <div>
                    <strong>{event.title}</strong>
                    {/* Convert the stored date into a readable date. */}
                    <small>{new Date(`${event.date}T00:00:00`).toLocaleDateString()} · {event.start} · {event.place}</small>
                  </div>
                </li>
              ))}
            </ul>
            // Otherwise, explain how the visitor can save an event.
            : <p className="muted">Save an event from the <Link className="link" to="/events">schedule</Link> to add it to your visit.</p>}
        </section>
      </div>

      {/* Display the visitor's application details and market announcements. */}
      <section className="card panel" style={{ marginTop: 24 }} id="notifs">
        {/* Only display application information if an application exists. */}
        {application && (
          <div style={{ marginBottom: 20 }}>
            <h2>Stallholder application</h2>
            <p className="muted" style={{ marginTop: 6 }}>{application.businessName} · {application.category} · Status: {application.status}</p>
          </div>
        )}

        <h2 style={{ marginBottom: 12 }}>Market announcements</h2>

        {/* Display announcements or a message if there are none. */}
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

// Private messages between stallholders and organisers.
function Messages() {
  // Store the messages and people that the current user can contact.
  const [messages, setMessages] = useState([]);
  const [recipients, setRecipients] = useState([]);

  // Store the selected recipient and the message being written.
  const [form, setForm] = useState({ recipientId: "", body: "" });

  // Store error and success messages.
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  // Fetch the messages from the backend.
  async function loadMessages() {
    try {
      setMessages(await getMessages());
    } catch (err) {
      // Display an error if the messages cannot be loaded.
      setError(err.message);
    }
  }

  // Load messages and available recipients when this component first appears.
  useEffect(() => {
    loadMessages();

    // Get the people who can receive messages.
    getMessageRecipients().then(setRecipients).catch((err) => setError(err.message));
  }, []);

  // Runs when the user submits the message form.
  async function handleSubmit(e) {
    e.preventDefault();

    // Clear previous messages before trying to send another message.
    setError("");
    setNotice("");

    try {
      // Send the message to the selected recipient.
      // Number() converts the recipient ID from a string into a number.
      await sendMessage({ recipientId: Number(form.recipientId), body: form.body });

      // Clear the message box after sending.
      setForm({ ...form, body: "" });

      // Show a confirmation message.
      setNotice("Message sent.");

      // Refresh the message list so the new message appears.
      loadMessages();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <section className="card panel" style={{ marginTop: 24 }} id="messages">
      <h2 style={{ marginBottom: 12 }}>Messages</h2>

      {/* Show an error or confirmation message when needed. */}
      {error && <p role="alert" className="muted" style={{ marginBottom: 12 }}>{error}</p>}
      {notice && <p role="status" className="muted" style={{ marginBottom: 12 }}>{notice}</p>}

      {/* Form used to send a private message. */}
      <form onSubmit={handleSubmit} style={{ display: "grid", gap: 10, maxWidth: 560 }}>
        <label className="field">
          <span>To</span>

          {/* The recipient is selected from the available people. */}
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

      {/* Display the user's sent and received messages. */}
      <div style={{ display: "grid", gap: 12, marginTop: 20 }}>
        {messages.map((message) => (
          <article key={message.id} style={{ borderTop: "1px solid var(--border)", paddingTop: 12 }}>
            <strong>
              {/* Show whether the message was sent or received. */}
              {message.sentByMe ? "To" : "From"} {message.otherName}

              {/* Mark unread received messages as new. */}
              {!message.sentByMe && !message.readAt && " · New"}
            </strong>

            {/* Display when the message was sent. */}
            <small className="muted" style={{ display: "block" }}>
              {new Date(message.sentAt).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}
            </small>

            <p className="muted">{message.body}</p>
          </article>
        ))}

        {/* Show a message if there are no messages to display. */}
        {messages.length === 0 && <p className="muted">No messages yet.</p>}
      </div>
    </section>
  );
}

// Social media platforms available on the public vendor profile.
const SOCIALS = ["instagram", "facebook", "tiktok"];

// Lets a stallholder update their own public profile.
function EditProfile({ vendor, onSaved }) {
  // Set the form's starting values using the existing vendor information.
  const [form, setForm] = useState({
    businessName: vendor.businessName,
    description: vendor.description,
    contactEmail: vendor.contactEmail,
    website: vendor.website || "",

    // Add a separate empty field for each social media link.
    ...Object.fromEntries(SOCIALS.map((name) => [name, vendor.social?.[name] || ""])),
  });

  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  // Runs when the stallholder submits their updated profile.
  async function handleSubmit(e) {
    e.preventDefault();

    // Clear any previous error or success message.
    setError("");
    setNotice("");

    // Keep only the social links that were filled in.
    // trim() removes spaces from the beginning and end of each link.
    const social = Object.fromEntries(
      SOCIALS.filter((name) => form[name].trim()).map((name) => [name, form[name].trim()]),
    );

    try {
      // Send the updated profile information to the backend.
      await updateVendor(vendor.id, {
        businessName: form.businessName,
        description: form.description,
        contactEmail: form.contactEmail,
        website: form.website,

        // Send the social links if at least one has been entered.
        // Otherwise, send null.
        social: Object.keys(social).length ? social : null,
      });

      setNotice("Profile updated.");

      // Tell the parent dashboard to reload its data.
      onSaved();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <section className="card panel" style={{ marginTop: 24 }} id="profile">
      <h2 style={{ marginBottom: 12 }}>Edit your public profile</h2>

      {/* Display any errors or confirmation messages. */}
      {error && <p role="alert" className="muted" style={{ marginBottom: 12 }}>{error}</p>}
      {notice && <p role="status" className="muted" style={{ marginBottom: 12 }}>{notice}</p>}

      {/* Form containing the vendor's editable profile information. */}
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

        {/* Create an input for each social media platform in the SOCIALS array. */}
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

// Dashboard displayed to stallholders.
export function StallholderDashboard() {
  const { user } = useOutletContext();

  // Load the dashboard information and the user's application.
  const { data, error, reload } = useLoad(() => Promise.all([getDashboard(), getMyApplication()]));

  // Wait until the information has loaded.
  if (!data) return <Loading error={error} />;

  // Separate the vendor details and application information.
  const [{ vendor }, application] = data;

  return (
    <>
      <DashHeader
        eyebrow="Stallholder Workspace"
        title={`Welcome, ${vendor?.businessName || user.name}.`}
        subtitle="Your application and approved business listing."
        // Only show the public profile link if the vendor is approved.
        action={vendor?.status === "approved" && <Link to={`/vendors/${vendor.id}`} className="btn btn-primary">View public profile ↗</Link>}
      />

      {/* Display the vendor's information if a vendor profile exists. */}
      {vendor ? (
        <section className="card panel" id="applications">
          <h2>{vendor.businessName}</h2>
          <p className="muted" style={{ marginTop: 6 }}>Application status: <strong>{vendor.status}</strong></p>

          {/* Approved vendors can see their profile statistics. */}
          {vendor.status === "approved"
            ? <div className="grid-3" style={{ marginTop: 20 }}>
              <div className="tile"><strong>{vendor.profileViews}</strong><p className="muted">Profile views</p></div>
              <div className="tile"><strong>{vendor.directionRequests}</strong><p className="muted">Direction requests</p></div>
              <div className="tile"><strong>{vendor.stall || "To be confirmed"}</strong><p className="muted">Stall number</p></div>
            </div>
            // If the application is not approved, show the review message.
            : <p className="muted" style={{ marginTop: 12 }}>The market team will review your application. Your business will appear publicly once it is approved.</p>}
        </section>
      ) : (
        // If there is no vendor profile, show the application information instead.
        <section className="card panel" id="applications">
          <h2>{application ? "Your application" : "Apply to join the market"}</h2>
          <p className="muted" style={{ marginTop: 8 }}>
            {application
              ? `${application.businessName} · ${application.category} · Status: ${application.status}`
              : "Submit your business details for review by the market team."}
          </p>

          {/* Allow the user to apply or submit a new application if rejected. */}
          {(!application || application.status === "rejected") && (
            <Link to="/apply" className="btn btn-primary" style={{ marginTop: 16 }}>
              {application ? "Submit a new application" : "Start application"}
            </Link>
          )}
        </section>
      )}

      {/* Only approved vendors can edit their public profile. */}
      {vendor?.status === "approved" && <EditProfile vendor={vendor} onSaved={reload} />}

      {/* Display the private messaging section. */}
      <Messages />
    </>
  );
}

// Dashboard displayed to market organisers.
export function OrganiserDashboard() {
  // Store the information loaded from the backend.
  const [data, setData] = useState(null);

  // Store the values entered into the announcement and event forms.
  const [announcementForm, setAnnouncementForm] = useState(emptyAnnouncement);
  const [eventForm, setEventForm] = useState(emptyEvent);

  // Store error and success messages.
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  // Load the dashboard summary, applications and announcements together.
  const load = () =>
    Promise.all([getDashboard(), getVendorApplications(), getAnnouncements()])
      .then(([summary, applications, announcements]) => setData({ summary, applications, announcements }));

  // Load the dashboard information when the component first appears.
  useEffect(() => {
    load().catch((err) => setError(err.message));
  }, []);

  // Runs an action, shows a message, then refreshes the page data.
  async function run(action, message = "") {
    setError("");
    setNotice("");

    try {
      // Perform the requested action, such as approving an application.
      await action();

      // Display a success message if one was provided.
      setNotice(message);

      // Reload the dashboard so the latest information is displayed.
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  // Update an application's status to approved or rejected.
  function reviewApplication(id, status) {
    run(() => updateVendorApplication(id, status));
  }

  // Publish a new announcement.
  function publishAnnouncement(e) {
    e.preventDefault();

    run(async () => {
      // Send the announcement form information to the backend.
      await createAnnouncement(announcementForm);

      // Reset the form after the announcement has been created.
      setAnnouncementForm(emptyAnnouncement);
    }, "Announcement published.");
  }

  // Add a new event to the market schedule.
  function addEvent(e) {
    e.preventDefault();

    run(async () => {
      // Send the event form information to the backend.
      await createEvent(eventForm);

      // Reset the form after the event has been created.
      setEventForm(emptyEvent);
    }, "Event added to the schedule.");
  }

  // Show the loading message until the dashboard data is available.
  if (!data) return <Loading error={error} />;

  // Separate the information stored in the data object.
  const { summary, applications, announcements } = data;

  return (
    <>
      <DashHeader
        eyebrow="ORGANISER WORKSPACE"
        title="Market overview."
        subtitle="Review stallholder applications and share updates with visitors."
        action={<Link to="/events" className="btn btn-primary">View schedule →</Link>}
      />

      {/* Display any errors or success messages. */}
      {error && <p role="alert" className="muted" style={{ marginBottom: 12 }}>{error}</p>}
      {notice && <p role="status" className="muted" style={{ marginBottom: 12 }}>{notice}</p>}

      {/* Show the main market statistics. */}
      <div className="grid-3" style={{ marginBottom: 24 }}>
        <StatCard value={summary.counts.applications} label="Pending applications" />
        <StatCard value={summary.counts.approvedVendors} label="Approved vendors" />
        <StatCard value={summary.counts.events} label="Scheduled events" />
      </div>

      <div className="two-col">
        {/* Section where organisers can review vendor applications. */}
        <section className="card panel" id="approvals">
          <h2 style={{ marginBottom: 12 }}>Vendor applications</h2>

          {/* Display the applications if there are any. */}
          {applications.length
            ? <div style={{ display: "grid", gap: 16 }}>
              {applications.map((application) => (
                <article key={application.id} style={{ borderTop: "1px solid var(--border)", paddingTop: 12 }}>
                  <strong>{application.businessName}</strong>
                  <p className="muted">{application.category} · {application.applicantEmail}</p>
                  <p className="muted" style={{ margin: "6px 0" }}>{application.description}</p>

                  {/* Buttons let organisers approve or reject the application. */}
                  <div className="row">
                    <button className="btn btn-primary" onClick={() => reviewApplication(application.id, "approved")}>Approve</button>
                    <button className="btn btn-light" onClick={() => reviewApplication(application.id, "rejected")}>Reject</button>
                  </div>
                </article>
              ))}
            </div>
            : <p className="muted">There are no pending applications.</p>}
        </section>

        {/* Section where organisers can publish announcements. */}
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

          {/* Display the five most recent announcements. */}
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

      {/* Section where organisers can add a new market event. */}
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
              {/* Create an option for each event category. */}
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

      {/* Organisers can also use the private messaging section. */}
      <Messages />
    </>
  );
}