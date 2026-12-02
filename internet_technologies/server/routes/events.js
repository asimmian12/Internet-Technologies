
import { Router } from "express";
import { pool } from "../config/database.js";
import { authenticate, requireRole } from "../middleware/auth.js";

// Create a router to handle event-related requests.
const router = Router();

// Check that a time follows the 24-hour HH:MM format.
const TIME_FORMAT = /^([01]\d|2[0-3]):[0-5]\d$/;

// Remove unnecessary spaces from a string.
// If the value is not a string, return an empty string.
const text = (value) => (typeof value === "string" ? value.trim() : "");

// Check that a date is real and follows the YYYY-MM-DD format.
// This also rejects dates that do not exist, such as 2026-02-31.
function isValidDate(value) {
  // Convert the date into a JavaScript Date object.
  const parsed = new Date(`${value}T00:00:00Z`);

  return (
    // Check that the date has the correct format.
    /^\d{4}-\d{2}-\d{2}$/.test(value) &&

    // Check that JavaScript successfully recognised the date.
    !Number.isNaN(parsed.getTime()) &&

    // Check that the date has not changed during conversion.
    parsed.toISOString().slice(0, 10) === value
  );
}

// POST route to create a new event.
// The user must be logged in and have the organiser role.
router.post("/", authenticate, requireRole("organiser"), async (req, res, next) => {

  // Get the submitted form data.
  // Use an empty object if no request body was provided.
  const body = req.body ?? {};

  // Get each event detail and remove unnecessary spaces.
  const title = text(body.title);
  const description = text(body.description);
  const date = text(body.date);
  const start = text(body.start);
  const end = text(body.end);
  const place = text(body.place);
  const type = text(body.type);
  const image = text(body.image);

  // Check that all the required event information is valid.
  const isValid =
    title && title.length <= 150 &&       // Title must not be empty or longer than 150 characters.
    description &&                       // Description must not be empty.
    place && place.length <= 150 &&      // Venue must not be empty or longer than 150 characters.
    type &&                              // Event category must be provided.
    isValidDate(date) &&                 // Date must be valid.
    TIME_FORMAT.test(start) &&           // Start time must use the correct format.
    (!end || (TIME_FORMAT.test(end) && end > start)) && // End time is optional, but must be valid and after the start time.
    image.length <= 500;                 // Image URL must not exceed 500 characters.

  // If any of the validation checks fail, return an error.
  if (!isValid) {
    return res.status(400).json({ message: "Enter a valid title, description, date, time, venue and event category." });
  }

  try {
    // Add the new event to the database.
    // The SELECT statement finds the category ID using its name.
    // This means we can save the category ID without looking it up separately.
    const [result] = await pool.execute(
      `INSERT INTO events
         (name, description, event_date, start_time, end_time, venue_name, category_id, image_url)
       SELECT ?, ?, ?, ?, ?, ?, id, ?
       FROM categories
       WHERE name = ? AND applies_to = 'event'`,
      [title, description, date, start, end || null, place, image || null, type],
    );

    // Check whether an event was actually inserted.
    // If no category matched the submitted name, no event will be added.
    if (result.affectedRows === 0) {
      return res.status(400).json({ message: "Choose a valid event category." });
    }

    // Return HTTP 201 to show that the event was successfully created.
    return res.status(201).json({ message: "Event added to the schedule." });

  } catch (error) {
    // Pass any unexpected database or server errors
    // to Express so the error-handling middleware can deal with them.
    return next(error);
  }
});

// GET route to retrieve the events from the database.
// Anyone can access this route without logging in.
router.get("/", async (req, res, next) => {
  try {
    // Retrieve event information and its category from the database.
    const [events] = await pool.execute(
      `SELECT e.id,
              e.name AS title,
              e.description AS \`desc\`,
              DAY(e.event_date) AS day,
              DATE_FORMAT(e.event_date, '%Y-%m-%d') AS date,
              TIME_FORMAT(e.start_time, '%H:%i') AS start,
              TIME_FORMAT(e.end_time, '%H:%i') AS end,
              e.venue_name AS place,
              c.name AS type,
              e.image_url AS image
       FROM events e
       JOIN categories c ON c.id = e.category_id
       ORDER BY e.event_date, e.start_time
       LIMIT 200`,
    );

    // Return the events as JSON so the frontend can display them.
    return res.json({ events });

  } catch (error) {
    // Pass any unexpected errors to Express error handling.
    return next(error);
  }
});

// PUT route to save or unsave an event for the logged-in user.
// The event ID is included in the URL.
router.put("/:id/save", authenticate, async (req, res, next) => {

  // Get the event ID from the URL.
  const { id } = req.params;

  // Get the saved value from the request body.
  // This should be true to save an event or false to remove it.
  const { saved } = req.body ?? {};

  // Check that the ID contains only numbers
  // and that saved is a true or false boolean value.
  if (!/^\d+$/.test(id) || typeof saved !== "boolean") {
    return res.status(400).json({ message: "Invalid saved event request." });
  }

  try {
    // If saved is true, add the event to the user's saved events.
    if (saved) {

      // First, check whether the event exists in the database.
      const [events] = await pool.execute(
        "SELECT id FROM events WHERE id = ?",
        [id]
      );

      // If the event does not exist, return a 404 error.
      if (events.length === 0) {
        return res.status(404).json({ message: "Event not found." });
      }

      // Save the event for the currently logged-in user.
      // INSERT IGNORE prevents an error if the user has already saved it.
      await pool.execute(
        "INSERT IGNORE INTO saved_events (user_id, event_id) VALUES (?, ?)",
        [req.user.id, id],
      );

    } else {
      // If saved is false, remove the event from the user's saved events.
      // Only the matching user's saved event is deleted.
      await pool.execute(
        "DELETE FROM saved_events WHERE user_id = ? AND event_id = ?",
        [req.user.id, id],
      );
    }

    // Tell the frontend whether the event is now saved or unsaved.
    return res.json({ saved });

  } catch (error) {
    // Pass any unexpected errors to Express error handling.
    return next(error);
  }
});

// Make this router available to the main Express application.
export default router;