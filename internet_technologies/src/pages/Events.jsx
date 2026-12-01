import { useEffect, useState } from "react";
import { PageHeader, Pill } from "../components/Ui.jsx";
import { getCurrentUser, getEvents, getFavourites, saveEvent } from "../.config/api.js";
import { marketImage } from "../data.js";

const TYPES = ["All events", "Live music", "Workshops", "Family fun"];
const WEEKDAYS = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];
const smallButton = { padding: "8px 14px" };

// Dates are stored as "YYYY-MM-DD" strings
const toDate = (key) => new Date(`${key}T00:00:00`);
const formatDate = (key, options) => toDate(key).toLocaleDateString("en-GB", options);
const eventsOn = (events, key) => events.filter((event) => event.date === key);

function dateKey(date) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

function Timeline({ events }) {
  const [selectedDate, setSelectedDate] = useState(events[0]?.date || "");
  const [type, setType] = useState("All events");
  const [saved, setSaved] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    getCurrentUser()
      .then((user) => (user ? getFavourites() : { events: [] }))
      .then((favourites) => {
        if (active) setSaved(favourites.events.map((event) => event.id));
      })
      .catch((err) => {
        if (active) setError(err.message);
      });
    return () => {
      active = false;
    };
  }, []);

  const dates = [...new Set(events.map((event) => event.date))].sort();
  // If a search hides the chosen day, show the first day that still has events
  const activeDate = dates.includes(selectedDate) ? selectedDate : dates[0] || "";
  const list = eventsOn(events, activeDate).filter(
    (event) => type === "All events" || event.type === type
  );

  async function toggle(id) {
    const shouldSave = !saved.includes(id);
    try {
      await saveEvent(id, shouldSave);
      setSaved((items) => (shouldSave ? [...items, id] : items.filter((item) => item !== id)));
      setError("");
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <>
      <div className="grid-7" style={{ marginBottom: 24 }}>
        {dates.map((date) => (
          <button
            key={date}
            className={`day-btn ${activeDate === date ? "day-active" : ""}`}
            onClick={() => setSelectedDate(date)}
          >
            <small>{formatDate(date, { weekday: "short" }).toUpperCase()}</small>
            <strong>{toDate(date).getDate()}</strong>
          </button>
        ))}
      </div>

      <div className="row wrap" style={{ gap: 8, marginBottom: 28 }}>
        {TYPES.map((t) => (
          <Pill key={t} active={type === t} onClick={() => setType(t)}>
            {t}
          </Pill>
        ))}
      </div>

      <h2 className="event-day-title">
        {activeDate
          ? formatDate(activeDate, { weekday: "long", day: "numeric", month: "long" })
          : "Market schedule"}
      </h2>
      <p className="muted" style={{ marginBottom: 24 }}>
        {list.length} wonderful thing{list.length !== 1 ? "s" : ""} to do
      </p>

      {error && <p role="alert" className="muted" style={{ marginBottom: 16 }}>{error}</p>}
      {list.length === 0 && <p className="muted">Nothing here yet. Try another day or category.</p>}

      {list.map((event) => (
        <div key={event.id} className="event-row">
          <div className="event-time">
            <strong>{event.start}</strong>
            <small>{event.end}</small>
          </div>
          <div className="card event-card">
            <div className="event-thumb">
              {event.image
                ? <img src={marketImage(event.image)} alt={event.title} />
                : <span className="event-thumb-icon">✦</span>}
            </div>
            <div className="event-info">
              <h3>{event.title}</h3>
              <p className="muted">{event.desc}</p>
              <span className="meta">{event.place} · {event.type}</span>
            </div>
            <button className="btn btn-light" style={{ flexShrink: 0 }} onClick={() => toggle(event.id)}>
              {saved.includes(event.id) ? "♥ Saved" : "♡ Save"}
            </button>
          </div>
        </div>
      ))}

      <p className="muted" style={{ fontSize: ".82rem", marginTop: 32 }}>
        All times are GMT. Accessible viewing areas available at Abbey Stage.
      </p>
    </>
  );
}

function CalendarView({ events }) {
  const [month, setMonth] = useState(new Date(2026, 10, 1));
  const [selectedDate, setSelectedDate] = useState("");

  // 6 weeks of days, starting on the Monday on or before the 1st
  const mondayOffset = (new Date(month.getFullYear(), month.getMonth(), 1).getDay() + 6) % 7;
  const cells = Array.from({ length: 42 }, (_, i) =>
    new Date(month.getFullYear(), month.getMonth(), 1 - mondayOffset + i)
  );
  const today = dateKey(new Date());
  const selectedEvents = eventsOn(events, selectedDate);

  function changeMonth(step) {
    setMonth(new Date(month.getFullYear(), month.getMonth() + step, 1));
  }

  return (
    <>
      <div className="row" style={{ gap: 8, marginBottom: 16 }}>
        <button className="btn btn-light" style={smallButton} onClick={() => changeMonth(-1)}>‹</button>
        <strong>{month.toLocaleDateString("en-GB", { month: "long", year: "numeric" })}</strong>
        <button className="btn btn-light" style={smallButton} onClick={() => setMonth(new Date())}>Today</button>
        <button className="btn btn-light" style={smallButton} onClick={() => changeMonth(1)}>›</button>
      </div>

      <div className="calendar">
        <div className="cal-head">
          {WEEKDAYS.map((day) => (
            <div key={day} className="cal-head-cell">{day}</div>
          ))}
        </div>

        <div className="cal-body">
          {cells.map((date) => {
            const key = dateKey(date);
            const inMonth = date.getMonth() === month.getMonth();
            return (
              <div
                key={key}
                className={`cal-cell ${inMonth ? "" : "cal-dim"}`}
                style={{ cursor: inMonth ? "pointer" : "default" }}
                onClick={() => inMonth && setSelectedDate(key)}
              >
                <span className={key === today ? "cal-today" : ""}>{date.getDate()}</span>
                {eventsOn(events, key).slice(0, 2).map((event) => (
                  <div
                    key={event.id}
                    className={`cal-event ${selectedDate === key ? "cal-event-red" : ""}`}
                  >
                    {event.start} {event.title}
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      </div>

      {selectedDate && (
        <section className="card panel" style={{ marginTop: 16 }}>
          <h3 style={{ marginBottom: 8 }}>{formatDate(selectedDate, { dateStyle: "long" })}</h3>
          {selectedEvents.length === 0 && <p className="muted">No events scheduled for this date.</p>}
          {selectedEvents.map((event) => (
            <p key={event.id} className="muted">{event.start} · {event.title} · {event.place}</p>
          ))}
        </section>
      )}

      <p className="muted" style={{ fontSize: ".83rem", marginTop: 16 }}>
        Select a highlighted date to explore events and save your favourites.
      </p>
    </>
  );
}

export default function Events() {
  const [view, setView] = useState("Timeline");
  const [events, setEvents] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    getEvents()
      .then(setEvents)
      .catch((err) => setError(err.message))
      .finally(() => setIsLoading(false));
  }, []);

  // Search looks at the name, description, venue and category
  const words = search.trim().toLowerCase();
  const visibleEvents = events.filter((event) =>
    `${event.title} ${event.desc} ${event.place} ${event.type}`.toLowerCase().includes(words)
  );

  return (
    <>
      <PageHeader
        title="Fill your days with wonder."
        subtitle="From the first twinkle to the last carol. Find your festive moment."
      />

      <div className="row between" style={{ marginBottom: 24 }}>
        <h2>
          {events[0]?.date
            ? formatDate(events[0].date, { month: "long", year: "numeric" })
            : "Market schedule"}
        </h2>
        <div
          className="row"
          style={{ background: "#fff", borderRadius: 999, border: "1px solid var(--border)", padding: 4, gap: 4 }}
        >
          {["Timeline", "Calendar"].map((name) => (
            <button
              key={name}
              onClick={() => setView(name)}
              style={{
                padding: "8px 20px",
                borderRadius: 999,
                border: 0,
                cursor: "pointer",
                background: view === name ? "var(--green)" : "transparent",
                color: view === name ? "#fff" : "var(--muted)",
                fontWeight: view === name ? 700 : 400,
                fontSize: ".9rem",
              }}
            >
              {name}
            </button>
          ))}
        </div>
      </div>

      <input
        className="input"
        type="search"
        aria-label="Search events"
        placeholder="Search events by name, activity or place"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        style={{ marginBottom: 24 }}
      />

      {error && <p role="alert" className="muted">{error}</p>}
      {isLoading && <p className="muted">Loading the event schedule...</p>}
      {!isLoading && view === "Timeline" && <Timeline events={visibleEvents} />}
      {!isLoading && view === "Calendar" && <CalendarView events={visibleEvents} />}
    </>
  );
}