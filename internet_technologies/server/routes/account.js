import { Router } from "express";
import { pool } from "../config/database.js";
import { authenticate, requireRole } from "../middleware/auth.js";

const router = Router();
router.use(authenticate);

// Trim a value if it is a string, otherwise give back an empty string
const text = (value) => (typeof value === "string" ? value.trim() : "");

router.get("/favourites", async (req, res, next) => {
  try {
    const [vendors] = await pool.execute(
      `SELECT v.id, v.business_name AS name, c.name AS category,
              v.description AS blurb, v.stall_number AS stall,
              (SELECT image_url FROM vendor_images
               WHERE vendor_id = v.id ORDER BY sort_order LIMIT 1) AS image
       FROM favourite_vendors f
       JOIN vendors v ON v.id = f.vendor_id
       JOIN categories c ON c.id = v.category_id
       WHERE f.user_id = ? AND v.application_status = 'approved'
       ORDER BY f.saved_at DESC`,
      [req.user.id],
    );
    const [events] = await pool.execute(
      `SELECT e.id, e.name AS title, DATE_FORMAT(e.event_date, '%Y-%m-%d') AS date,
              TIME_FORMAT(e.start_time, '%H:%i') AS start, e.venue_name AS place
       FROM saved_events s
       JOIN events e ON e.id = s.event_id
       WHERE s.user_id = ?
       ORDER BY e.event_date, e.start_time`,
      [req.user.id],
    );
    return res.json({ vendors, events });
  } catch (error) {
    return next(error);
  }
});

router.get("/announcements", async (req, res, next) => {
  try {
    // "visitor" -> "visitors", "stallholder" -> "stallholders", "organiser" -> "organisers"
    const audience = `${req.user.role}s`;
    const [announcements] = await pool.execute(
      `SELECT id, title, message, target_audience AS audience, created_at AS createdAt
       FROM notifications
       WHERE (? = 'organisers' OR target_audience IN ('all', ?))
         AND (expires_at IS NULL OR expires_at > CURRENT_TIMESTAMP)
       ORDER BY created_at DESC
       LIMIT 50`,
      [audience, audience],
    );
    return res.json({ announcements });
  } catch (error) {
    return next(error);
  }
});

router.post("/announcements", requireRole("organiser"), async (req, res, next) => {
  const title = text(req.body?.title);
  const message = text(req.body?.message);
  const audience = req.body?.audience;

  if (!title || title.length > 150 || !message || message.length > 4000) {
    return res.status(400).json({ message: "Enter a title (up to 150 characters) and a message (up to 4,000 characters)." });
  }
  if (!["all", "visitors", "stallholders"].includes(audience)) {
    return res.status(400).json({ message: "Choose a valid audience." });
  }

  try {
    const [result] = await pool.execute(
      `INSERT INTO notifications (title, message, target_audience, created_by)
       VALUES (?, ?, ?, ?)`,
      [title, message, audience, req.user.id],
    );
    return res.status(201).json({
      announcement: { id: result.insertId, title, message, audience },
    });
  } catch (error) {
    return next(error);
  }
});

router.post("/vendor-applications", requireRole("visitor"), async (req, res, next) => {
  const businessName = text(req.body?.businessName);
  const category = text(req.body?.category);
  const description = text(req.body?.description);
  const stallNumber = text(req.body?.stallNumber);
  const email = text(req.body?.contactEmail).toLowerCase();

  if (!businessName || businessName.length > 150 || !category || !description || description.length > 4000) {
    return res.status(400).json({ message: "Enter a business name, category and description." });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ message: "Enter a valid contact email address." });
  }
  if (stallNumber.length > 10) {
    return res.status(400).json({ message: "Stall number can be up to 10 characters." });
  }

  try {
    const [existing] = await pool.execute(
      `SELECT id FROM vendors
       WHERE owner_id = ? AND application_status IN ('pending', 'approved')
       LIMIT 1`,
      [req.user.id],
    );
    if (existing.length) {
      return res.status(409).json({ message: "You already have an application or approved listing." });
    }

    const [result] = await pool.execute(
      `INSERT INTO vendors (owner_id, business_name, category_id, description, stall_number, contact_email)
       SELECT ?, ?, id, ?, ?, ?
       FROM categories
       WHERE name = ? AND applies_to = 'vendor'`,
      [req.user.id, businessName, description, stallNumber || null, email, category],
    );
    if (result.affectedRows === 0) {
      return res.status(400).json({ message: "Choose one of the listed vendor categories." });
    }
    return res.status(201).json({ message: "Your application has been sent for review." });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({ message: "That stall number is already taken." });
    }
    return next(error);
  }
});

router.get("/my-application", async (req, res, next) => {
  try {
    const [applications] = await pool.execute(
      `SELECT v.id, v.business_name AS businessName, c.name AS category,
              v.description, v.application_status AS status, v.stall_number AS stall
       FROM vendors v
       JOIN categories c ON c.id = v.category_id
       WHERE v.owner_id = ?
       ORDER BY v.id DESC
       LIMIT 1`,
      [req.user.id],
    );
    return res.json({ application: applications[0] || null });
  } catch (error) {
    return next(error);
  }
});

router.get("/vendor-applications", requireRole("organiser"), async (_req, res, next) => {
  try {
    const [applications] = await pool.execute(
      `SELECT v.id, v.business_name AS businessName, c.name AS category,
              v.description, v.stall_number AS stall, v.contact_email AS contactEmail,
              v.application_status AS status, v.owner_id AS ownerId,
              u.email AS applicantEmail, v.created_at AS createdAt
       FROM vendors v
       JOIN categories c ON c.id = v.category_id
       JOIN users u ON u.id = v.owner_id
       WHERE v.application_status = 'pending'
       ORDER BY v.id`,
    );
    return res.json({ applications });
  } catch (error) {
    return next(error);
  }
});

router.patch("/vendor-applications/:id", requireRole("organiser"), async (req, res, next) => {
  const { id } = req.params;
  const { status } = req.body ?? {};
  if (!/^\d+$/.test(id) || !["approved", "rejected"].includes(status)) {
    return res.status(400).json({ message: "Choose approved or rejected." });
  }

  // Both updates succeed together or not at all
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const [result] = await connection.execute(
      "UPDATE vendors SET application_status = ? WHERE id = ? AND application_status = 'pending'",
      [status, id],
    );
    if (result.affectedRows === 0) {
      await connection.rollback();
      return res.status(404).json({ message: "Pending application not found." });
    }

    if (status === "approved") {
      await connection.execute(
        "UPDATE users SET role = 'stallholder' WHERE id = (SELECT owner_id FROM vendors WHERE id = ?)",
        [id],
      );
    }

    // A rejected application gives its stall number back so someone else can use it
    if (status === "rejected") {
      await connection.execute("UPDATE vendors SET stall_number = NULL WHERE id = ?", [id]);
    }

    await connection.commit();
    return res.json({ message: `Application ${status}.` });
  } catch (error) {
    await connection.rollback();
    return next(error);
  } finally {
    connection.release();
  }
});

router.get("/dashboard", async (req, res, next) => {
  const { id, role } = req.user;
  try {
    if (role === "visitor") {
      const [rows] = await pool.execute(
        `SELECT (SELECT COUNT(*) FROM favourite_vendors WHERE user_id = ?) AS vendors,
                (SELECT COUNT(*) FROM saved_events WHERE user_id = ?) AS events`,
        [id, id],
      );
      return res.json({ role, counts: rows[0] });
    }

    if (role === "stallholder") {
      const [rows] = await pool.execute(
        `SELECT id, business_name AS businessName, application_status AS status,
                description, contact_email AS contactEmail, website, social_media AS social,
                stall_number AS stall, profile_views AS profileViews,
                direction_requests AS directionRequests
         FROM vendors
         WHERE owner_id = ?
         ORDER BY id DESC
         LIMIT 1`,
        [id],
      );
      return res.json({ role, vendor: rows[0] || null });
    }

    if (role === "organiser") {
      const [rows] = await pool.execute(
        `SELECT (SELECT COUNT(*) FROM vendors WHERE application_status = 'pending') AS applications,
                (SELECT COUNT(*) FROM vendors WHERE application_status = 'approved') AS approvedVendors,
                (SELECT COUNT(*) FROM events) AS events`,
      );
      return res.json({ role, counts: rows[0] });
    }

    return res.status(403).json({ message: "Your account role is not supported." });
  } catch (error) {
    return next(error);
  }
});

export default router;