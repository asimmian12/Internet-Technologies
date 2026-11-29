import { Router } from "express";
import { pool } from "../config/database.js";
import { authenticate, requireRole } from "../middleware/auth.js";

const router = Router();

// Express 5 sends errors from async routes to the error handler,
// so the routes below do not need their own try/catch.

// Runs for every route with :id, so each handler can trust it
router.param("id", (req, res, next, id) => {
  if (!/^\d+$/.test(id)) {
    return res.status(400).json({ message: "Invalid vendor." });
  }
  next();
});

const notFound = (res) => res.status(404).json({ message: "Vendor not found." });

const cleanText = (value) =>
  typeof value === "string" ? value.trim().slice(0, 100) : "";

const text = (value) => (typeof value === "string" ? value.trim() : "");

// Only web addresses are accepted, so a link can never be "javascript:..."
const isWebUrl = (value) => typeof value === "string" && value.length <= 255 && /^https?:\/\/\S+$/i.test(value);

const vendorSelect = `
  SELECT v.id, v.business_name AS name, c.name AS category,
         v.description AS blurb, v.stall_number AS stall,
         v.website, v.social_media AS social, v.contact_email AS email,
         (SELECT image_url FROM vendor_images
          WHERE vendor_id = v.id ORDER BY sort_order LIMIT 1) AS image
  FROM vendors v
  JOIN categories c ON c.id = v.category_id
  WHERE v.application_status = 'approved'
`;

// List vendors, with optional search and category filters
router.get("/", async (req, res) => {
  const search = cleanText(req.query.search);
  const category = cleanText(req.query.category);

  let sql = vendorSelect;
  const values = [];

  if (search) {
    const like = `%${search}%`;
    sql += " AND (v.business_name LIKE ? OR v.description LIKE ? OR c.name LIKE ?)";
    values.push(like, like, like);
  }
  if (category) {
    sql += " AND c.name = ?";
    values.push(category);
  }
  sql += " ORDER BY v.business_name LIMIT 100";

  const [vendors] = await pool.execute(sql, values);
  res.json({ vendors });
});

// One vendor, with all of its images. Also counts the profile view
router.get("/:id", async (req, res) => {
  const [vendors] = await pool.execute(`${vendorSelect} AND v.id = ?`, [req.params.id]);
  if (vendors.length === 0) return notFound(res);

  const [images] = await pool.execute(
    "SELECT image_url FROM vendor_images WHERE vendor_id = ? ORDER BY sort_order",
    [req.params.id],
  );
  await pool.execute(
    "UPDATE vendors SET profile_views = profile_views + 1 WHERE id = ?",
    [req.params.id],
  );

  res.json({ vendor: { ...vendors[0], images: images.map((i) => i.image_url) } });
});

// A stallholder can update only the vendor profile they own.
// Stall number and statuses are left out on purpose: the organiser controls those.
router.put("/:id", authenticate, requireRole("stallholder"), async (req, res) => {
  const [vendors] = await pool.execute("SELECT owner_id FROM vendors WHERE id = ?", [req.params.id]);
  if (vendors.length === 0) return notFound(res);
  if (vendors[0].owner_id !== req.user.id) {
    return res.status(403).json({ message: "You do not have permission to do that." });
  }

  const businessName = text(req.body?.businessName);
  const description = text(req.body?.description);
  const email = text(req.body?.contactEmail).toLowerCase();
  const website = text(req.body?.website);
  const social = req.body?.social ?? null; // for example { "instagram": "https://..." }

  if (!businessName || businessName.length > 150 || !description || description.length > 4000) {
    return res.status(400).json({ message: "Enter a business name and a description." });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ message: "Enter a valid contact email address." });
  }
  if (website && !isWebUrl(website)) {
    return res.status(400).json({ message: "Website must start with http:// or https://." });
  }
  if (social !== null) {
    const links = typeof social === "object" && !Array.isArray(social) ? Object.values(social) : null;
    if (!links || links.length > 5 || !links.every(isWebUrl)) {
      return res.status(400).json({ message: "Social links must be web addresses, up to 5." });
    }
  }

  await pool.execute(
    `UPDATE vendors
     SET business_name = ?, description = ?, contact_email = ?, website = ?, social_media = ?
     WHERE id = ?`,
    [businessName, description, email, website || null, social && JSON.stringify(social), req.params.id],
  );
  res.json({ message: "Profile updated." });
});

router.get("/:id/feedback", async (req, res) => {
  // LEFT JOIN keeps feedback whose account was deleted (user_id is NULL)
  const [feedback] = await pool.execute(
    `SELECT f.id, f.rating, f.comment, f.submitted_at AS submittedAt,
            COALESCE(CONCAT(u.first_name, ' ', LEFT(u.last_name, 1), '.'), 'Anonymous') AS name
     FROM feedback f
     JOIN vendors v ON v.id = f.vendor_id
     LEFT JOIN users u ON u.id = f.user_id
     WHERE f.vendor_id = ? AND v.application_status = 'approved'
     ORDER BY f.submitted_at DESC LIMIT 50`,
    [req.params.id],
  );
  res.json({ feedback });
});

router.post("/:id/feedback", authenticate, async (req, res) => {
  const rating = Number(req.body?.rating);
  const comment = typeof req.body?.comment === "string" ? req.body.comment.trim() : "";

  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return res.status(400).json({ message: "Choose a rating from 1 to 5." });
  }
  if (comment.length > 2000) {
    return res.status(400).json({ message: "Feedback must be 2,000 characters or fewer." });
  }

  // Only inserts if the vendor exists and is approved
  const [result] = await pool.execute(
    `INSERT INTO feedback (user_id, vendor_id, rating, comment)
     SELECT ?, id, ?, ? FROM vendors
     WHERE id = ? AND application_status = 'approved'`,
    [req.user.id, rating, comment || null, req.params.id],
  );
  if (result.affectedRows === 0) return notFound(res);

  res.status(201).json({ message: "Thank you for sharing your feedback." });
});

router.put("/:id/favourite", authenticate, async (req, res) => {
  const saved = req.body?.saved;
  if (typeof saved !== "boolean") {
    return res.status(400).json({ message: "Invalid favourite request." });
  }

  if (saved) {
    const [vendors] = await pool.execute(
      "SELECT id FROM vendors WHERE id = ? AND application_status = 'approved'",
      [req.params.id],
    );
    if (vendors.length === 0) return notFound(res);

    // IGNORE skips the insert if this vendor is already saved
    await pool.execute(
      "INSERT IGNORE INTO favourite_vendors (user_id, vendor_id) VALUES (?, ?)",
      [req.user.id, req.params.id],
    );
  } else {
    await pool.execute(
      "DELETE FROM favourite_vendors WHERE user_id = ? AND vendor_id = ?",
      [req.user.id, req.params.id],
    );
  }

  res.json({ saved });
});

router.post("/:id/directions", async (req, res) => {
  const [result] = await pool.execute(
    `UPDATE vendors SET direction_requests = direction_requests + 1
     WHERE id = ? AND application_status = 'approved'`,
    [req.params.id],
  );
  if (result.affectedRows === 0) return notFound(res);

  res.json({ message: "Direction request recorded." });
});

export default router;