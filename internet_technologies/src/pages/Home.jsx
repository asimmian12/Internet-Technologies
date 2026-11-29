import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { SectionHeader, VendorCard } from "../components/Ui.jsx";
import { IMG } from "../data.js";
import { getEvents, getMarketInfo, getVendors } from "../.config/api.js";

function EventCard({ event }) {
  const date = new Date(`${event.date}T00:00:00`);
  const month = date.toLocaleDateString("en-GB", { month: "short" }).toUpperCase();

  return (
    <div className="card event-mini">
      <div className="date-chip">
        <strong>{date.getDate()}</strong>
        <small>{month}</small>
      </div>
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

export default function Home() {
  const [vendors, setVendors] = useState([]);
  const [events, setEvents] = useState([]);
  const [market, setMarket] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([getVendors(), getEvents(), getMarketInfo()])
      .then(([vendorData, eventData, marketData]) => {
        setVendors(vendorData);
        setEvents(eventData);
        setMarket(marketData);
      })
      .catch((err) => setError(err.message));
  }, []);

  const dates = market?.dateRange || "Market dates to be confirmed";

  let entry = "Entry price to be confirmed";
  let hours = "Opening hours to be confirmed";

  if (market) {
    entry = Number(market.entryPrice) === 0 ? "Free entry for everyone" : `Entry: £${market.entryPrice}`;
    hours = `Every day, ${market.opensAt} – ${market.closesAt}`;
    if (market.weekendClosesAt) {
      hours += ` · Fridays & Saturdays until ${market.weekendClosesAt}`;
    }
  }

  const stats = [
    { value: vendors.length, label: "approved makers" },
    { value: events.length, label: "scheduled events" },
    { value: dates, label: "a season of festive joy" },
  ];

  return (
    <>
      <section className="hero" style={{ backgroundImage: `url(${IMG.market})` }}>
        <span className="badge badge-white" style={{ fontSize: ".75rem", fontWeight: 700, letterSpacing: ".06em" }}>
          THE MAGIC RETURNS
        </span>
        <h1>
          A little wonder.<br />A lot of Christmas.
        </h1>
        <p>Come together for handcrafted gifts, warming treats and unforgettable moments in the heart of Paisley.</p>
        <div className="hero-row">
          <Link to="/vendors" className="btn btn-primary">Explore the market →</Link>
          <Link to="/events" className="btn btn-white">What's on</Link>
        </div>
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

      <SectionHeader title="Made with heart. Found in Paisley." linkTo="/vendors" linkLabel="View all vendors" />
      <p className="muted" style={{ marginBottom: 20 }}>Meet the independent makers bringing the magic.</p>
      {error && <p role="alert" className="muted">{error}</p>}
      {!error && vendors.length === 0 && <p className="muted">No approved makers are listed yet.</p>}
      <div className="grid-3">
        {vendors.slice(0, 3).map((vendor) => (
          <VendorCard key={vendor.id} vendor={vendor} />
        ))}
      </div>

      <SectionHeader title="Make a little time for magic." linkTo="/events" linkLabel="Full schedule" />
      <div className="grid-3" style={{ marginBottom: 44 }}>
        {events.slice(0, 3).map((event) => (
          <EventCard key={event.id} event={event} />
        ))}
      </div>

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