import { Router } from "express";
import { pool } from "../config/database.js";

const router = Router();

router.get("/", async (_req, res, next) => {
  try {
    const [rows] = await pool.execute(
      `SELECT market_name AS name,
              CONCAT(UPPER(DATE_FORMAT(start_date, '%d %b')), ' — ',
                     UPPER(DATE_FORMAT(end_date, '%d %b %Y'))) AS dateRange,
              venue_name AS location,
              TIME_FORMAT(opening_time, '%l:%i%p') AS opensAt,
              TIME_FORMAT(closing_time, '%l:%i%p') AS closesAt,
              TIME_FORMAT(weekend_closing_time, '%l:%i%p') AS weekendClosesAt,
              entry_price AS entryPrice
       FROM market_settings
       WHERE id = 1`,
    );

    return res.json({ market: rows[0] || null });
  } catch (error) {
    return next(error);
  }
});

export default router;