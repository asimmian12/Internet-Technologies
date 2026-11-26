import { Router } from "express";
import { pool } from "../config/database.js";
import { authenticate } from "../middleware/auth.js";

const router = Router();

const vendorSelect = `
  SELECT v.id, v.business_name AS name, c.name AS category,
         v.description AS blurb, v.stall_number AS stall,
         v.image_url AS image, v.website_url AS website,
         v.social_url AS social, v.contact_email AS email
  FROM vendors v
  JOIN categories c ON c.id = v.category_id
  WHERE v.application_status = 'approved' AND c.applies_to = 'vendor'
`;

router.get("/", async (req, res, next) => {
  const search = typeof req.query.search === "string" ? req.query.search.trim().slice(0, 100) : "";
  const category = typeof req.query.category === "string" ? req.query.category.trim().slice(0, 100) : "";
  const conditions = [];
  const values = [];

  if (search) {
    conditions.push("(v.business_name LIKE ? OR v.description LIKE ? OR c.name LIKE ?)");
    values.push(`%${search}%`, `%${search}%`, `%${search}%`);
  }
  if (category) {
    conditions.push("c.name = ?");
    values.push(category);
  }

  try {
    const [vendors] = await pool.execute(
      `${vendorSelect}${conditions.length ? ` AND ${conditions.join(" AND ")}` : ""}
       ORDER BY v.business_name LIMIT 100`,
      values,
    );
    return res.json({ vendors });
  } catch (error) {
    return next(error);
  }
});

router.get("/:id/feedback", async (req, res, next) => {
  if (!/^\d+$/.test(req.params.id)) {
    return res.status(400).json({ message: "Invalid vendor." });
  }

  try {
    const [feedback] = await pool.execute(
      `SELECT f.id, f.rating, f.comment, f.submitted_at AS submittedAt,
              CONCAT(u.first_name, ' ', LEFT(u.last_name, 1), '.') AS name
       FROM feedback f
       JOIN users u ON u.id = f.user_id
       JOIN vendors v ON v.id = f.vendor_id
       WHERE f.vendor_id = ? AND v.application_status = 'approved'
       ORDER BY f.submitted_at DESC LIMIT 50`,
      [req.params.id],
    );
    return res.json({ feedback });
  } catch (error) {
    return next(error);
  }
});

router.post("/:id/feedback", authenticate, async (req, res, next) => {
  const rating = Number(req.body?.rating);
  const comment = typeof req.body?.comment === "string" ? req.body.comment.trim() : "";
  if (!/^\d+$/.test(req.params.id) || !Number.isInteger(rating) || rating < 1 || rating > 5) {
    return res.status(400).json({ message: "Choose a rating from 1 to 5." });
  }
  if (comment.length > 2000) {
    return res.status(400).json({ message: "Feedback must be 2,000 characters or fewer." });
  }

  try {
    const [result] = await pool.execute(
      `INSERT INTO feedback (user_id, vendor_id, rating, comment)
       SELECT ?, id, ?, ? FROM vendors
       WHERE id = ? AND application_status = 'approved'`,
      [req.user.id, rating, comment || null, req.params.id],
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Vendor not found." });
    }
    return res.status(201).json({ message: "Thank you for sharing your feedback." });
  } catch (error) {
    return next(error);
  }
});

router.put("/:id/favourite", authenticate, async (req, res, next) => {
  if (!/^\d+$/.test(req.params.id) || typeof req.body?.saved !== "boolean") {
    return res.status(400).json({ message: "Invalid favourite request." });
  }

  try {
    if (req.body.saved) {
      const [vendors] = await pool.execute(
        "SELECT id FROM vendors WHERE id = ? AND application_status = 'approved'",
        [req.params.id],
      );
      if (!vendors.length) {
        return res.status(404).json({ message: "Vendor not found." });
      }
      await pool.execute(
        `INSERT IGNORE INTO favourite_vendors (user_id, vendor_id)
         SELECT ?, id FROM vendors WHERE id = ? AND application_status = 'approved'`,
        [req.user.id, req.params.id],
      );
    } else {
      await pool.execute(
        "DELETE FROM favourite_vendors WHERE user_id = ? AND vendor_id = ?",
        [req.user.id, req.params.id],
      );
    }

    return res.json({ saved: req.body.saved });
  } catch (error) {
    return next(error);
  }
});

router.post("/:id/directions", async (req, res, next) => {
  if (!/^\d+$/.test(req.params.id)) {
    return res.status(400).json({ message: "Invalid vendor." });
  }

  try {
    const [result] = await pool.execute(
      `UPDATE vendors SET direction_requests = direction_requests + 1
       WHERE id = ? AND application_status = 'approved'`,
      [req.params.id],
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Vendor not found." });
    }
    return res.json({ message: "Direction request recorded." });
  } catch (error) {
    return next(error);
  }
});

router.get("/:id", async (req, res, next) => {
  if (!/^\d+$/.test(req.params.id)) {
    return res.status(400).json({ message: "Invalid vendor." });
  }

  try {
    const [vendors] = await pool.execute(`${vendorSelect} AND v.id = ? LIMIT 1`, [req.params.id]);
    if (vendors.length === 0) {
      return res.status(404).json({ message: "Vendor not found." });
    }
    const [products] = await pool.execute(
      `SELECT id, name, description, price, image_url AS image
       FROM products WHERE vendor_id = ? ORDER BY id`,
      [req.params.id],
    );
    await pool.execute(
      "UPDATE vendors SET profile_views = profile_views + 1 WHERE id = ?",
      [req.params.id],
    );
    return res.json({ vendor: { ...vendors[0], products } });
  } catch (error) {
    return next(error);
  }
});

export default router;
