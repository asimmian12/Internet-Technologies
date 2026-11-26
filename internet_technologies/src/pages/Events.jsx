import { useEffect, useState } from "react";
import { PageHeader, Pill } from "../components/Ui.jsx";
import { getEvents, getFavourites, saveEvent } from "../.config/api.js";
import { getCurrentUser } from "../.config/api.js";
import { marketImage } from "../data.js";

const TYPES    = ["All events", "Live music", "Workshops", "Family fun", "Food & drink"];

/* ── Timeline view ─────────────────────────────────────────────────────────── */
function Timeline({ events }) {
  const [selectedDate, setSelectedDate] = useState(events[0]?.date || "");
  const [type, setType] = useState("All events");
  const [saved, setSaved] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    getCurrentUser()
      .then((user) => user ? getFavourites() : { events: [] })
      .then((favourites) => {
        if (active) setSaved(favourites.events.map((event) => event.id));
      })
      .catch((requestError) => {
        if (active) setError(requestError.message);
      });
    return () => { active = false; };
  }, []);

  const list = events.filter((event) =>
    event.date === selectedDate && (type === "All events" || event.type === type)
  );

  async function toggle(id) {
    const shouldSave = !saved.includes(id);
    try {
      await saveEvent(id, shouldSave);
      setSaved((items) => shouldSave ? [...items, id] : items.filter((item) => item !== id));
      setError("");
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  const dates = [...new Set(events.map((event) => event.date))].sort();
  const selectedDateObject = selectedDate ? new Date(`${selectedDate}T00:00:00`) : null;
  const eventCount = list.length;

  return (
    <>
      {/* Day selector */}
      <div className="grid-7" style={{ marginBottom: 24 }}>
        {dates.map((date) => (
          <button
            key={date}
            className={`day-btn ${selectedDate === date ? "day-active" : ""}`}
            onClick={() => setSelectedDate(date)}
          >
            <small>{new Date(`${date}T00:00:00`).toLocaleDateString("en-GB", { weekday: "short" }).toUpperCase()}</small>
            <strong>{new Date(`${date}T00:00:00`).getDate()}</strong>
          </button>
        ))}
      </div>

      {/* Type filters */}
      <div className="row wrap" style={{ gap: 8, marginBottom: 28 }}>
        {TYPES.map((t) => (
          <Pill key={t} active={type === t} onClick={() => setType(t)}>{t}</Pill>
        ))}
      </div>

      {/* Day heading */}
      <h2 className="event-day-title">{selectedDateObject?.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" }) || "Market schedule"}</h2>
      <p className="muted" style={{ marginBottom: 24 }}>
        {eventCount} wonderful thing{eventCount !== 1 ? "s" : ""} to do
      </p>

      {/* Event rows */}
      {error && <p role="alert" className="muted" style={{ marginBottom: 16 }}>{error}</p>}
      {list.length === 0 && (
        <p className="muted">Nothing here yet. Try another day or category.</p>
      )}
      {list.map((e) => (
        <div key={e.id} className="event-row">
          <div className="event-time">
            <strong>{e.start}</strong>
            <small>{e.end}</small>
          </div>
          <div className="card event-card">
            <div className="event-thumb">
              {e.image
                ? <img src={marketImage(e.image)} alt={e.title} />
                : <span className="event-thumb-icon">✦</span>
              }
            </div>
            <div className="event-info">
              <h3>{e.title}</h3>
              <p className="muted">{e.desc}</p>
              <span className="meta">{e.place} · {e.type}</span>
            </div>
            <button
              className="btn btn-light"
              style={{ flexShrink: 0 }}
              onClick={() => toggle(e.id)}
            >
              {saved.includes(e.id) ? "♥ Saved" : "♡ Save"}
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

/* ── Calendar view ─────────────────────────────────────────────────────────── */
function CalendarView({ events }) {
  const [month, setMonth] = useState(new Date(2026, 10, 1));
  const [selectedDate, setSelectedDate] = useState("");
  const monthStart = new Date(month.getFullYear(), month.getMonth(), 1);
  const mondayOffset = (monthStart.getDay() + 6) % 7;
  const cells = Array.from({ length: 42 }, (_, i) =>
    new Date(month.getFullYear(), month.getMonth(), 1 - mondayOffset + i)
  );
  const monthTitle = month.toLocaleDateString("en-GB", { month: "long", year: "numeric" });

  function dateKey(date) {
    const monthNumber = String(date.getMonth() + 1).padStart(2, "0");
    const dayNumber = String(date.getDate()).padStart(2, "0");
    return `${date.getFullYear()}-${monthNumber}-${dayNumber}`;
  }

  return (
    <>
      {/* Nav row */}
      <div className="row between" style={{ marginBottom: 16 }}>
        <div className="row" style={{ gap: 8 }}>
          <button className="btn btn-light" style={{ padding: "8px 14px" }} onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))}>‹</button>
          <strong>{monthTitle}</strong>
          <button className="btn btn-light" style={{ padding: "8px 14px" }} onClick={() => setMonth(new Date())}>Today</button>
          <button className="btn btn-light" style={{ padding: "8px 14px" }} onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))}>›</button>
        </div>
      </div>

      <div className="calendar">
        {/* Header row */}
        <div className="cal-head">
          {["MON","TUE","WED","THU","FRI","SAT","SUN"].map((d) => (
            <div key={d} className="cal-head-cell">{d}</div>
          ))}
        </div>
        {/* Day cells */}
        <div className="cal-body">
          {cells.map((date) => {
            const inMonth = date.getMonth() === month.getMonth() && date.getFullYear() === month.getFullYear();
            const dateString = dateKey(date);
            const isToday = dateString === dateKey(new Date());
            const dayEvents = events.filter((event) => event.date === dateString).slice(0, 2);
            return (
              <div
                key={dateString}
                className={`cal-cell ${!inMonth ? "cal-dim" : ""}`}
                onClick={() => inMonth && setSelectedDate(dateString)}
                style={{ cursor: inMonth ? "pointer" : "default" }}
              >
                <span className={isToday ? "cal-today" : ""}>{date.getDate()}</span>
                {dayEvents.map((e) => (
                  <div
                    key={e.id}
                    className={`cal-event ${selectedDate === dateString ? "cal-event-red" : ""}`}
                  >
                    {e.start} {e.title}
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      </div>

      {selectedDate && (
        <section className="card panel" style={{ marginTop: 16 }}>
          <h3 style={{ marginBottom: 8 }}>{new Date(`${selectedDate}T00:00:00`).toLocaleDateString("en-GB", { dateStyle: "long" })}</h3>
          {events.filter((event) => event.date === selectedDate).length
            ? events.filter((event) => event.date === selectedDate).map((event) => (
              <p key={event.id} className="muted">{event.start} · {event.title} · {event.place}</p>
            ))
            : <p className="muted">No events scheduled for this date.</p>}
        </section>
      )}

      <p className="muted" style={{ fontSize: ".83rem", marginTop: 16 }}>
        Select a highlighted date to explore events and save your favourites.
      </p>
    </>
  );
}

/* ── Events page ───────────────────────────────────────────────────────────── */
export default function Events() {
  const [view, setView] = useState("Timeline");
  const [events, setEvents] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getEvents()
      .then(setEvents)
      .catch((requestError) => setError(requestError.message))
      .finally(() => setIsLoading(false));
  }, []);

  return (
    <>
      <PageHeader
        title="Fill your days with wonder."
        subtitle="From the first twinkle to the last carol. Find your festive moment."
      />

      {/* Month + view toggle */}
      <div className="row between" style={{ marginBottom: 24 }}>
        <h2 style={{ display: "flex", alignItems: "center", gap: 6 }}>
          {events[0]?.date
            ? new Date(`${events[0].date}T00:00:00`).toLocaleDateString("en-GB", { month: "long", year: "numeric" })
            : "Market schedule"}
        </h2>
        <div
          className="row"
          style={{ background: "#fff", borderRadius: 999, border: "1px solid var(--border)", padding: 4, gap: 4 }}
        >
          {["Timeline", "Calendar"].map((v) => (
            <button
              key={v}
              onClick={() => setView(v)}
              style={{
                padding: "8px 20px", borderRadius: 999, border: 0, cursor: "pointer",
                background: view === v ? "var(--green)" : "transparent",
                color: view === v ? "#fff" : "var(--muted)",
                fontWeight: view === v ? 700 : 400, fontSize: ".9rem",
              }}
            >
              {v}
            </button>
          ))}
        </div>
      </div>

      {error && <p role="alert" className="muted">{error}</p>}
      {isLoading
        ? <p className="muted">Loading the event schedule...</p>
        : view === "Timeline"
          ? <Timeline events={events} />
          : <CalendarView events={events} />}
    </>
  );
}
