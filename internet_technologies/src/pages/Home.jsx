import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { SectionHeader, VendorCard } from "../components/Ui.jsx";
import { IMG } from "../data.js";
import { getEvents, getMarketInfo, getVendors } from "../.config/api.js";

export default function Home() {
  const [vendors, setVendors] = useState([]);
  const [events, setEvents] = useState([]);
  const [market, setMarket] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([getVendors(), getEvents(), getMarketInfo()])
      .then(([makers, schedule, details]) => {
        setVendors(makers);
        setEvents(schedule);
        setMarket(details);
      })
      .catch((requestError) => setError(requestError.message));
  }, []);

  const seasonDates = market?.dateRange || "Market dates to be confirmed";
  const entryLabel = !market
    ? "Entry price to be confirmed"
    : Number(market.entryPrice) === 0
      ? "Free entry for everyone"
      : `Entry: £${market.entryPrice}`;

  return (
    <>
      {/* Hero */}
      <section className="hero" style={{ backgroundImage: `url(${IMG.market})` }}>
        <span className="badge badge-white" style={{ fontSize: ".75rem", fontWeight: 700, letterSpacing: ".06em" }}>
          THE MAGIC RETURNS
        </span>
        <h1>A little wonder.<br />A lot of Christmas.</h1>
        <p>Come together for handcrafted gifts, warming treats and unforgettable moments in the heart of Paisley.</p>
        <div className="hero-row">
          <Link to="/vendors" className="btn btn-primary">Explore the market →</Link>
          <Link to="/events" className="btn btn-white">What's on</Link>
        </div>
        <div className="hero-bar">
          <span>
            <strong style={{ fontSize: ".85rem" }}>{seasonDates}</strong><br />
            <small style={{ opacity: .65 }}>
              {market
                ? `Every day, ${market.opensAt} – ${market.closesAt}${market.weekendClosesAt ? ` · Fridays & Saturdays until ${market.weekendClosesAt}` : ""}`
                : "Opening hours to be confirmed"}
            </small>
          </span>
          <span style={{ fontSize: ".9rem" }}>{market?.location || "Paisley"}</span>
          <span style={{ color: "var(--green)", fontWeight: 600, fontSize: ".9rem" }}>
            {entryLabel}
          </span>
        </div>
      </section>

      {/* Featured vendors */}
      <SectionHeader title="Made with heart. Found in Paisley." linkTo="/vendors" linkLabel="View all vendors" />
      <p className="muted" style={{ marginBottom: 20 }}>Meet the independent makers bringing the magic.</p>
      {error && <p role="alert" className="muted">{error}</p>}
      <div className="grid-3">
        {vendors.slice(0, 3).map((v) => <VendorCard key={v.id} vendor={v} />)}
      </div>
      {!error && vendors.length === 0 && <p className="muted">No approved makers are listed yet.</p>}

      {/* Featured events */}
      <SectionHeader title="Make a little time for magic." linkTo="/events" linkLabel="Full schedule" />
      <div className="grid-3" style={{ marginBottom: 44 }}>
        {events.slice(0, 3).map((e) => (
            <div key={e.id} className="card event-mini">
              <div className="date-chip">
                <strong>{new Date(`${e.date}T00:00:00`).getDate()}</strong>
                <small>{new Date(`${e.date}T00:00:00`).toLocaleDateString("en-GB", { month: "short" }).toUpperCase()}</small>
              </div>
              <div>
                <span className="label">{e.type}</span>
                <h3 style={{ margin: "4px 0" }}>{e.title}</h3>
                <p className="muted" style={{ fontSize: ".83rem" }}>{e.start} · {e.place}</p>
              </div>
            </div>
        ))}
      </div>

      {/* Stats strip */}
      <div className="stats-strip">
        <div className="tile">
          <strong>{vendors.length}</strong>
          <span className="muted" style={{ fontSize: ".88rem" }}>approved makers</span>
        </div>
        <div className="tile">
          <strong>{events.length}</strong>
          <span className="muted" style={{ fontSize: ".88rem" }}>scheduled events</span>
        </div>
        <div className="tile">
          <strong>{seasonDates}</strong>
          <span className="muted" style={{ fontSize: ".88rem" }}>a season of festive joy</span>
        </div>
      </div>
    </>
  );
}
