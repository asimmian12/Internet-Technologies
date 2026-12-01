import { Router } from "express";
import { pool } from "../config/database.js";
import { authenticate, requireRole } from "../middleware/auth.js";

const router = Router();

const TIME_FORMAT = /^([01]\d|2[0-3]):[0-5]\d$/;

// Trimmed string, or "" if the value is not a string
const text = (value) => (typeof value === "string" ? value.trim() : "");

// Accepts only real dates in YYYY-MM-DD format (rejects 2026-02-31)
function isValidDate(value) {
  const parsed = new Date(`${value}T00:00:00Z`);
  return (
    /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    !Number.isNaN(parsed.getTime()) &&
    parsed.toISOString().slice(0, 10) === value
  );
}

router.post("/", authenticate, requireRole("organiser"), async (req, res, next) => {
  const body = req.body ?? {};
  const title = text(body.title);
  const description = text(body.description);
  const date = text(body.date);
  const start = text(body.start);
  const end = text(body.end);
  const place = text(body.place);
  const type = text(body.type);
  const image = text(body.image);

  const isValid =
    title && title.length <= 150 &&
    description &&
    place && place.length <= 150 &&
    type &&
    isValidDate(date) &&
    TIME_FORMAT.test(start) &&
    (!end || (TIME_FORMAT.test(end) && end > start)) &&
    image.length <= 500;

  if (!isValid) {
    return res.status(400).json({ message: "Enter a valid title, description, date, time, venue and event category." });
  }

  try {
    // The category name is turned into its id by the SELECT
    const [result] = await pool.execute(
      `INSERT INTO events
         (name, description, event_date, start_time, end_time, venue_name, category_id, image_url)
       SELECT ?, ?, ?, ?, ?, ?, id, ?
       FROM categories
       WHERE name = ? AND applies_to = 'event'`,
      [title, description, date, start, end || null, place, image || null, type],
    );

    if (result.affectedRows === 0) {
      return res.status(400).json({ message: "Choose a valid event category." });
    }
    return res.status(201).json({ message: "Event added to the schedule." });
  } catch (error) {
    return next(error);
  }
});

router.get("/", async (req, res, next) => {
  try {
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
    return res.json({ events });
  } catch (error) {
    return next(error);
  }
});

router.put("/:id/save", authenticate, async (req, res, next) => {
  const { id } = req.params;
  const { saved } = req.body ?? {};

  if (!/^\d+$/.test(id) || typeof saved !== "boolean") {
    return res.status(400).json({ message: "Invalid saved event request." });
  }

  try {
    if (saved) {
      const [events] = await pool.execute("SELECT id FROM events WHERE id = ?", [id]);
      if (events.length === 0) {
        return res.status(404).json({ message: "Event not found." });
      }
      // IGNORE skips the insert if the user has already saved this event
      await pool.execute(
        "INSERT IGNORE INTO saved_events (user_id, event_id) VALUES (?, ?)",
        [req.user.id, id],
      );
    } else {
      await pool.execute(
        "DELETE FROM saved_events WHERE user_id = ? AND event_id = ?",
        [req.user.id, id],
      );
    }
    return res.json({ saved });
  } catch (error) {
    return next(error);
  }
});

export default router;