
import { useEffect, useState } from "react";
import { PageHeader, Pill } from "../components/Ui.jsx";
import { getCurrentUser, getEvents, getFavourites, saveEvent } from "../.config/api.js";
import { marketImage } from "../data.js";

// Event categories available in the timeline filter.
const TYPES = ["All events", "Live music", "Workshops", "Family fun"];

// Names of the days displayed at the top of the calendar.
const WEEKDAYS = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];

// Reusable styling for the smaller calendar buttons.
const smallButton = { padding: "8px 14px" };

// Convert a date string into a JavaScript Date object.
// Adding T00:00:00 helps ensure the date is interpreted at midnight.
const toDate = (key) => new Date(`${key}T00:00:00`);

// Convert a date into a readable format using UK date settings.
const formatDate = (key, options) => toDate(key).toLocaleDateString("en-GB", options);

// Return only the events that take place on the selected date.
const eventsOn = (events, key) => events.filter((event) => event.date === key);

// Convert a Date object into a YYYY-MM-DD string.
// This format matches the dates stored with the events.
function dateKey(date) {
  // Get the month and add 1 because JavaScript months start at 0.
  // padStart(2, "0") makes sure single-digit months have a leading zero.
  const month = String(date.getMonth() + 1).padStart(2, "0");

  // Get the day of the month and add a leading zero if needed.
  const day = String(date.getDate()).padStart(2, "0");

  // Combine the year, month and day into one date string.
  return `${date.getFullYear()}-${month}-${day}`;
}

// Displays events in a timeline and allows visitors to save favourites.
function Timeline({ events }) {
  // Select the first available event date when the timeline opens.
  const [selectedDate, setSelectedDate] = useState(events[0]?.date || "");

  // Store the selected event category.
  const [type, setType] = useState("All events");

  // Store the IDs of events saved by the current user.
  const [saved, setSaved] = useState([]);

  // Store any error messages.
  const [error, setError] = useState("");

  // Load the user's saved events when the timeline first appears.
  useEffect(() => {
    // This variable helps prevent state updates if the component is removed.
    let active = true;

    // Check whether someone is currently logged in.
    getCurrentUser()
      .then((user) => (user ? getFavourites() : { events: [] }))

      // Get the IDs of the user's saved events.
      .then((favourites) => {
        if (active) setSaved(favourites.events.map((event) => event.id));
      })

      // Display an error if the request fails.
      .catch((err) => {
        if (active) setError(err.message);
      });

    // Runs when the component is removed from the page.
    return () => {
      active = false;
    };
  }, []);

  // Get all event dates, remove duplicates and sort them into date order.
  const dates = [...new Set(events.map((event) => event.date))].sort();

  // If a search hides the chosen day, show the first day that still has events.
  const activeDate = dates.includes(selectedDate) ? selectedDate : dates[0] || "";

  // Get events for the selected date and filter them by category.
  const list = eventsOn(events, activeDate).filter(
    (event) => type === "All events" || event.type === type
  );

  // Save or remove an event from the user's favourites.
  async function toggle(id) {
    // Check whether the event is currently saved.
    const shouldSave = !saved.includes(id);

    try {
      // Tell the backend to save or remove the event.
      await saveEvent(id, shouldSave);

      // Update the saved events in the page.
      // If saving, add the ID; otherwise, remove it from the array.
      setSaved((items) => (shouldSave ? [...items, id] : items.filter((item) => item !== id)));

      // Clear any previous error message.
      setError("");
    } catch (err) {
      // Display an error if saving or removing the event fails.
      setError(err.message);
    }
  }

  return (
    <>
      {/* Display a button for each date that has an event. */}
      <div className="grid-7" style={{ marginBottom: 24 }}>
        {dates.map((date) => (
          <button
            key={date}
            // Apply a different style to the currently selected date.
            className={`day-btn ${activeDate === date ? "day-active" : ""}`}
            onClick={() => setSelectedDate(date)}
          >
            {/* Display the weekday and day number. */}
            <small>{formatDate(date, { weekday: "short" }).toUpperCase()}</small>
            <strong>{toDate(date).getDate()}</strong>
          </button>
        ))}
      </div>

      {/* Display buttons for filtering events by category. */}
      <div className="row wrap" style={{ gap: 8, marginBottom: 28 }}>
        {TYPES.map((t) => (
          <Pill key={t} active={type === t} onClick={() => setType(t)}>
            {t}
          </Pill>
        ))}
      </div>

      {/* Display the full date of the selected day. */}
      <h2 className="event-day-title">
        {activeDate
          ? formatDate(activeDate, { weekday: "long", day: "numeric", month: "long" })
          : "Market schedule"}
      </h2>

      {/* Show how many events match the selected date and category. */}
      <p className="muted" style={{ marginBottom: 24 }}>
        {list.length} wonderful thing{list.length !== 1 ? "s" : ""} to do
      </p>

      {/* Display an error if loading or saving information fails. */}
      {error && <p role="alert" className="muted" style={{ marginBottom: 16 }}>{error}</p>}

      {/* Show a message if no events match the selected filters. */}
      {list.length === 0 && <p className="muted">Nothing here yet. Try another day or category.</p>}

      {/* Loop through the matching events and display each one. */}
      {list.map((event) => (
        <div key={event.id} className="event-row">
          {/* Display the event's start and end times. */}
          <div className="event-time">
            <strong>{event.start}</strong>
            <small>{event.end}</small>
          </div>

          <div className="card event-card">
            {/* Display the event image if one is available. */}
            <div className="event-thumb">
              {event.image
                ? <img src={marketImage(event.image)} alt={event.title} />
                : <span className="event-thumb-icon">✦</span>}
            </div>

            {/* Display the main event information. */}
            <div className="event-info">
              <h3>{event.title}</h3>
              <p className="muted">{event.desc}</p>
              <span className="meta">{event.place} · {event.type}</span>
            </div>

            {/* Button text changes depending on whether the event is saved. */}
            <button className="btn btn-light" style={{ flexShrink: 0 }} onClick={() => toggle(event.id)}>
              {saved.includes(event.id) ? "♥ Saved" : "♡ Save"}
            </button>
          </div>
        </div>
      ))}

      {/* Display additional information below the timeline. */}
      <p className="muted" style={{ fontSize: ".82rem", marginTop: 32 }}>
        All times are GMT. Accessible viewing areas available at Abbey Stage.
      </p>
    </>
  );
}

// Displays events in a monthly calendar.
function CalendarView({ events }) {
  // Start by displaying November 2026.
  const [month, setMonth] = useState(new Date(2026, 10, 1));

  // Store the date selected by the user.
  const [selectedDate, setSelectedDate] = useState("");

  // Calculate how many empty days appear before the first day of the month.
  // JavaScript uses 0 for Sunday, so the calculation changes Sunday to the end of the week.
  const mondayOffset = (new Date(month.getFullYear(), month.getMonth(), 1).getDay() + 6) % 7;

  // Create 42 date cells so the calendar always displays six full weeks.
  // The calculation starts on the Monday before or on the first day of the month.
  const cells = Array.from({ length: 42 }, (_, i) =>
    new Date(month.getFullYear(), month.getMonth(), 1 - mondayOffset + i)
  );

  // Get today's date in YYYY-MM-DD format.
  const today = dateKey(new Date());

  // Get all events scheduled for the selected date.
  const selectedEvents = eventsOn(events, selectedDate);

  // Move forwards or backwards by the selected number of months.
  function changeMonth(step) {
    setMonth(new Date(month.getFullYear(), month.getMonth() + step, 1));
  }

  return (
    <>
      {/* Buttons for changing the month and returning to the current month. */}
      <div className="row" style={{ gap: 8, marginBottom: 16 }}>
        <button className="btn btn-light" style={smallButton} onClick={() => changeMonth(-1)}>‹</button>

        {/* Display the current month and year. */}
        <strong>{month.toLocaleDateString("en-GB", { month: "long", year: "numeric" })}</strong>

        <button className="btn btn-light" style={smallButton} onClick={() => setMonth(new Date())}>Today</button>
        <button className="btn btn-light" style={smallButton} onClick={() => changeMonth(1)}>›</button>
      </div>

      <div className="calendar">
        {/* Display the weekday headings across the calendar. */}
        <div className="cal-head">
          {WEEKDAYS.map((day) => (
            <div key={day} className="cal-head-cell">{day}</div>
          ))}
        </div>

        {/* Display all 42 calendar date cells. */}
        <div className="cal-body">
          {cells.map((date) => {
            // Convert the date into the same format used by the event data.
            const key = dateKey(date);

            // Check whether this date belongs to the currently displayed month.
            const inMonth = date.getMonth() === month.getMonth();

            return (
              <div
                key={key}
                // Dates outside the current month receive a faded style.
                className={`cal-cell ${inMonth ? "" : "cal-dim"}`}
                style={{ cursor: inMonth ? "pointer" : "default" }}

                // Only allow dates in the current month to be selected.
                onClick={() => inMonth && setSelectedDate(key)}
              >
                {/* Highlight today's date. */}
                <span className={key === today ? "cal-today" : ""}>{date.getDate()}</span>

                {/* Display up to two events on each calendar date. */}
                {eventsOn(events, key).slice(0, 2).map((event) => (
                  <div
                    key={event.id}
                    // Highlight events belonging to the selected date.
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

      {/* Display more information about the selected date. */}
      {selectedDate && (
        <section className="card panel" style={{ marginTop: 16 }}>
          <h3 style={{ marginBottom: 8 }}>{formatDate(selectedDate, { dateStyle: "long" })}</h3>

          {/* Show a message if there are no events on this date. */}
          {selectedEvents.length === 0 && <p className="muted">No events scheduled for this date.</p>}

          {/* Display the events for the selected date. */}
          {selectedEvents.map((event) => (
            <p key={event.id} className="muted">{event.start} · {event.title} · {event.place}</p>
          ))}
        </section>
      )}

      {/* Explain how to use the calendar. */}
      <p className="muted" style={{ fontSize: ".83rem", marginTop: 16 }}>
        Select a highlighted date to explore events and save your favourites.
      </p>
    </>
  );
}

// Main events page, which allows visitors to search and change the event view.
export default function Events() {
  // Store which type of event view is currently selected.
  const [view, setView] = useState("Timeline");

  // Store the events received from the backend.
  const [events, setEvents] = useState([]);

  // Track whether the event information is still loading.
  const [isLoading, setIsLoading] = useState(true);

  // Store any error returned by the API.
  const [error, setError] = useState("");

  // Store the text entered into the search box.
  const [search, setSearch] = useState("");

  // Fetch the events when the page first loads.
  useEffect(() => {
    getEvents()
      .then(setEvents)
      .catch((err) => setError(err.message))

      // Runs whether the request succeeds or fails.
      .finally(() => setIsLoading(false));
  }, []);

  // Search looks at the name, description, venue and category.
  // trim() removes unnecessary spaces and toLowerCase() ignores capital letters.
  const words = search.trim().toLowerCase();

  // Only keep events that contain the search text.
  const visibleEvents = events.filter((event) =>
    `${event.title} ${event.desc} ${event.place} ${event.type}`.toLowerCase().includes(words)
  );

  return (
    <>
      {/* Reusable heading for the events page. */}
      <PageHeader
        title="Fill your days with wonder."
        subtitle="From the first twinkle to the last carol. Find your festive moment."
      />

      <div className="row between" style={{ marginBottom: 24 }}>
        {/* Display the month and year of the first event, if available. */}
        <h2>
          {events[0]?.date
            ? formatDate(events[0].date, { month: "long", year: "numeric" })
            : "Market schedule"}
        </h2>

        {/* Buttons for switching between the timeline and calendar views. */}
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

                // Give the selected view a different background and text colour.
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

      {/* Search box for finding events by name, activity or location. */}
      <input
        className="input"
        type="search"
        aria-label="Search events"
        placeholder="Search events by name, activity or place"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        style={{ marginBottom: 24 }}
      />

      {/* Display an error or loading message when needed. */}
      {error && <p role="alert" className="muted">{error}</p>}
      {isLoading && <p className="muted">Loading the event schedule...</p>}

      {/* Show the timeline once loading has finished and Timeline is selected. */}
      {!isLoading && view === "Timeline" && <Timeline events={visibleEvents} />}

      {/* Show the calendar once loading has finished and Calendar is selected. */}
      {!isLoading && view === "Calendar" && <CalendarView events={visibleEvents} />}
    </>
  );
}