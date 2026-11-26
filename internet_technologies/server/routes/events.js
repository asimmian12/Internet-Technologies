import { Router } from "express";
import { pool } from "../config/database.js";
import { authenticate, requireRole } from "../middleware/auth.js";

const router = Router();

router.post("/", authenticate, requireRole("organiser"), async (req, res, next) => {
  const { title, date, start, end, place, type } = req.body ?? {};
  const description = typeof req.body?.description === "string" ? req.body.description.trim() : "";
  const image = typeof req.body?.image === "string" ? req.body.image.trim() : "";
  const parsedDate = typeof date === "string" ? new Date(`${date}T00:00:00Z`) : null;
  const validDate = parsedDate && !Number.isNaN(parsedDate.getTime()) &&
    /^\d{4}-\d{2}-\d{2}$/.test(date) &&
    parsedDate.toISOString().slice(0, 10) === date;
  if (
    typeof title !== "string" || !title.trim() || title.length > 150 ||
    !validDate ||
    typeof start !== "string" || !/^([01]\d|2[0-3]):[0-5]\d$/.test(start) ||
    (end && (typeof end !== "string" || !/^([01]\d|2[0-3]):[0-5]\d$/.test(end) || end < start)) ||
    typeof place !== "string" || !place.trim() || place.length > 150 ||
    typeof type !== "string" || !type.trim() || description.length > 4000 ||
    image.length > 2048
  ) {
    return res.status(400).json({ message: "Enter a valid title, date, time, venue and event category." });
  }

  try {
    const [result] = await pool.execute(
      `INSERT INTO events (
         name, description, event_date, start_time, end_time,
         venue_name, category_id, image_url
       )
       SELECT ?, ?, ?, ?, ?, ?, id, ?
       FROM categories WHERE name = ? AND applies_to = 'event' LIMIT 1`,
      [title.trim(), description || null, date, start, end || null, place.trim(), image || null, type],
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
      `SELECT e.id, e.name AS title, e.description AS \`desc\`,
              DAY(e.event_date) AS day, DATE_FORMAT(e.event_date, '%Y-%m-%d') AS date,
              TIME_FORMAT(e.start_time, '%H:%i') AS start,
              TIME_FORMAT(e.end_time, '%H:%i') AS end,
              e.venue_name AS place, c.name AS type, e.image_url AS image
       FROM events e
       JOIN categories c ON c.id = e.category_id
       WHERE c.applies_to = 'event'
       ORDER BY e.event_date, e.start_time LIMIT 200`,
    );
    return res.json({ events });
  } catch (error) {
    return next(error);
  }
});

router.put("/:id/save", authenticate, async (req, res, next) => {
  if (!/^\d+$/.test(req.params.id) || typeof req.body?.saved !== "boolean") {
    return res.status(400).json({ message: "Invalid saved event request." });
  }

  try {
    if (req.body.saved) {
      const [events] = await pool.execute("SELECT id FROM events WHERE id = ?", [req.params.id]);
      if (!events.length) {
        return res.status(404).json({ message: "Event not found." });
      }
      await pool.execute(
        `INSERT IGNORE INTO saved_events (user_id, event_id)
         SELECT ?, id FROM events WHERE id = ?`,
        [req.user.id, req.params.id],
      );
    } else {
      await pool.execute(
        "DELETE FROM saved_events WHERE user_id = ? AND event_id = ?",
        [req.user.id, req.params.id],
      );
    }

    return res.json({ saved: req.body.saved });
  } catch (error) {
    return next(error);
  }
});

export default router;
