import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { SectionHeader, VendorCard } from "../components/Ui.jsx";
import { IMG } from "../data.js";
import { getEvents, getMarketInfo, getVendors } from "../.config/api.js";

// Displays a small card containing information about an event.
function EventCard({ event }) {
  // Convert the event date into a JavaScript Date object.
  // Adding T00:00:00 helps treat the date as local midnight.
  const date = new Date(`${event.date}T00:00:00`);

  // Get the short month name, such as DEC, and convert it to uppercase.
  const month = date.toLocaleDateString("en-GB", { month: "short" }).toUpperCase();

  return (
    <div className="card event-mini">
      {/* Display the day and month of the event. */}
      <div className="date-chip">
        <strong>{date.getDate()}</strong>
        <small>{month}</small>
      </div>

      {/* Display the event category, title, start time and location. */}
      <div>
        <span className="label">{event.type}</span>
        <h3 style={{ margin: "4px 0" }}>{event.title}</h3>
        <p className="muted" style={{ fontSize: ".83rem" }}>
          {event.start} · {event.place}
        </p>
      </div>
    </div>
  );
}

// Main component for the market homepage.
export default function Home() {
  // Stores the list of approved vendors received from the API.
  const [vendors, setVendors] = useState([]);

  // Stores the list of events received from the API.
  const [events, setEvents] = useState([]);

  // Stores the market information, such as dates, location and opening hours.
  const [market, setMarket] = useState(null);

  // Stores an error message if loading the homepage data fails.
  const [error, setError] = useState("");

  // Runs once when the homepage first appears.
  useEffect(() => {
    // Request the vendors, events and market information at the same time.
    // Promise.all waits for all three requests to finish.
    Promise.all([getVendors(), getEvents(), getMarketInfo()])
      .then(([vendorData, eventData, marketData]) => {
        // Save each API response in its matching state variable.
        setVendors(vendorData);
        setEvents(eventData);
        setMarket(marketData);
      })
      .catch((err) => setError(err.message));
      // If any request fails, save its error message.
  }, []);

  // Use the market dates if available, otherwise show a default message.
  const dates = market?.dateRange || "Market dates to be confirmed";

  // Set default messages in case the market information has not loaded.
  let entry = "Entry price to be confirmed";
  let hours = "Opening hours to be confirmed";

  // Update the entry price and opening hours if market information is available.
  if (market) {
    // Check whether entry is free or whether visitors need to pay.
    entry = Number(market.entryPrice) === 0 ? "Free entry for everyone" : `Entry: £${market.entryPrice}`;

    // Display the normal daily opening hours.
    hours = `Every day, ${market.opensAt} – ${market.closesAt}`;

    // Add the later closing time for Fridays and Saturdays if it exists.
    if (market.weekendClosesAt) {
      hours += ` · Fridays & Saturdays until ${market.weekendClosesAt}`;
    }
  }

  // Create an array of statistics to display near the bottom of the homepage.
  const stats = [
    { value: vendors.length, label: "approved makers" },
    { value: events.length, label: "scheduled events" },
    { value: dates, label: "a season of festive joy" },
  ];

  return (
    <>
      {/* Main banner at the top of the homepage. */}
      <section className="hero" style={{ backgroundImage: `url(${IMG.market})` }}>
        <span className="badge badge-white" style={{ fontSize: ".75rem", fontWeight: 700, letterSpacing: ".06em" }}>
          THE MAGIC RETURNS
        </span>

        {/* Main heading and introduction to the Christmas market. */}
        <h1>
          A little wonder.<br />A lot of Christmas.
        </h1>
        <p>Come together for handcrafted gifts, warming treats and unforgettable moments in the heart of Paisley.</p>

        {/* Links that take visitors to the vendors and events pages. */}
        <div className="hero-row">
          <Link to="/vendors" className="btn btn-primary">Explore the market →</Link>
          <Link to="/events" className="btn btn-white">What's on</Link>
        </div>

        {/* Display the market dates, opening hours, location and entry price. */}
        <div className="hero-bar">
          <span>
            <strong style={{ fontSize: ".85rem" }}>{dates}</strong>
            <br />
            <small style={{ opacity: 0.65 }}>{hours}</small>
          </span>
          <span style={{ fontSize: ".9rem" }}>{market?.location || "Paisley"}</span>
          <span style={{ color: "var(--green)", fontWeight: 600, fontSize: ".9rem" }}>{entry}</span>
        </div>
      </section>

      {/* Heading and link for the vendors section. */}
      <SectionHeader title="Made with heart. Found in Paisley." linkTo="/vendors" linkLabel="View all vendors" />
      <p className="muted" style={{ marginBottom: 20 }}>Meet the independent makers bringing the magic.</p>

      {/* Show an error message if the vendor data could not be loaded. */}
      {error && <p role="alert" className="muted">{error}</p>}

      {/* Show a message if there are no approved vendors and no loading error. */}
      {!error && vendors.length === 0 && <p className="muted">No approved makers are listed yet.</p>}

      {/* Display up to three vendor cards on the homepage. */}
      <div className="grid-3">
        {vendors.slice(0, 3).map((vendor) => (
          <VendorCard key={vendor.id} vendor={vendor} />
        ))}
      </div>

      {/* Heading and link for the upcoming events section. */}
      <SectionHeader title="Make a little time for magic." linkTo="/events" linkLabel="Full schedule" />

      {/* Display up to three event cards. */}
      <div className="grid-3" style={{ marginBottom: 44 }}>
        {events.slice(0, 3).map((event) => (
          <EventCard key={event.id} event={event} />
        ))}
      </div>

      {/* Display the homepage statistics. */}
      <div className="stats-strip">
        {stats.map((stat) => (
          <div key={stat.label} className="tile">
            <strong>{stat.value}</strong>
            <span className="muted" style={{ fontSize: ".88rem" }}>{stat.label}</span>
          </div>
        ))}
      </div>
    </>
  );
}