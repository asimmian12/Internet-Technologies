import { Router } from "express";
import { pool } from "../config/database.js";
import { authenticate, requireRole } from "../middleware/auth.js";

const router = Router();
router.use(authenticate);

router.get("/favourites", async (req, res, next) => {
  try {
    const [vendors] = await pool.execute(
      `SELECT v.id, v.business_name AS name, c.name AS category,
              v.description AS blurb, v.stall_number AS stall, v.image_url AS image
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
    const organizer = req.user.role === "organiser";
    const [announcements] = await pool.execute(
      `SELECT id, title, message, target_audience AS audience,
              created_at AS createdAt
       FROM notifications
       WHERE ${organizer ? "1 = 1" : "(target_audience = 'all' OR target_audience = ?)"}
         AND (expires_at IS NULL OR expires_at > CURRENT_TIMESTAMP)
       ORDER BY created_at DESC LIMIT 50`,
      organizer ? [] : [req.user.role],
    );
    return res.json({ announcements });
  } catch (error) {
    return next(error);
  }
});

router.post("/announcements", requireRole("organiser"), async (req, res, next) => {
  const title = typeof req.body?.title === "string" ? req.body.title.trim() : "";
  const message = typeof req.body?.message === "string" ? req.body.message.trim() : "";
  const audience = req.body?.audience;
  if (!title || title.length > 200 || !message || message.length > 4000) {
    return res.status(400).json({ message: "Enter a title (up to 200 characters) and a message (up to 4,000 characters)." });
  }
  if (!["all", "visitor", "stallholder"].includes(audience)) {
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
  const businessName = typeof req.body?.businessName === "string" ? req.body.businessName.trim() : "";
  const category = typeof req.body?.category === "string" ? req.body.category.trim() : "";
  const description = typeof req.body?.description === "string" ? req.body.description.trim() : "";
  const stallNumber = typeof req.body?.stallNumber === "string" ? req.body.stallNumber.trim() : "";
  const email = typeof req.body?.contactEmail === "string" ? req.body.contactEmail.trim().toLowerCase() : "";

  if (!businessName || businessName.length > 150 || !category || !description || description.length > 4000) {
    return res.status(400).json({ message: "Enter a business name, category and description." });
  }
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ message: "Enter a valid contact email address." });
  }

  try {
    const [existing] = await pool.execute(
      `SELECT id FROM vendors
       WHERE owner_id = ? AND application_status IN ('pending', 'approved') LIMIT 1`,
      [req.user.id],
    );
    if (existing.length) {
      return res.status(409).json({ message: "You already have an application or approved listing." });
    }

    const [result] = await pool.execute(
      `INSERT INTO vendors (
         owner_id, business_name, category_id, description, stall_number,
         contact_email, application_status
       )
       SELECT ?, ?, id, ?, ?, ?, 'pending'
       FROM categories WHERE name = ? AND applies_to = 'vendor' LIMIT 1`,
      [req.user.id, businessName, description, stallNumber || null, email || null, category],
    );
    if (result.affectedRows === 0) {
      return res.status(400).json({ message: "Choose one of the listed vendor categories." });
    }
    return res.status(201).json({ message: "Your application has been sent for review." });
  } catch (error) {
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
       ORDER BY v.id DESC LIMIT 1`,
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
       LEFT JOIN users u ON u.id = v.owner_id
       WHERE v.application_status = 'pending'
       ORDER BY v.id`,
    );
    return res.json({ applications });
  } catch (error) {
    return next(error);
  }
});

router.patch("/vendor-applications/:id", requireRole("organiser"), async (req, res, next) => {
  const status = req.body?.status;
  if (!/^\d+$/.test(req.params.id) || !["approved", "rejected"].includes(status)) {
    return res.status(400).json({ message: "Choose approved or rejected." });
  }

  let connection;
  try {
    connection = await pool.getConnection();
    await connection.beginTransaction();
    const [applications] = await connection.execute(
      "SELECT owner_id FROM vendors WHERE id = ? AND application_status = 'pending' FOR UPDATE",
      [req.params.id],
    );
    if (!applications.length) {
      await connection.rollback();
      return res.status(404).json({ message: "Pending application not found." });
    }

    await connection.execute(
      "UPDATE vendors SET application_status = ? WHERE id = ?",
      [status, req.params.id],
    );
    if (status === "approved" && applications[0].owner_id) {
      await connection.execute(
        "UPDATE users SET role = 'stallholder' WHERE id = ?",
        [applications[0].owner_id],
      );
    }
    await connection.commit();
    return res.json({ message: `Application ${status}.` });
  } catch (error) {
    if (connection) await connection.rollback();
    return next(error);
  } finally {
    if (connection) connection.release();
  }
});

router.get("/dashboard", async (req, res, next) => {
  try {
    if (req.user.role === "visitor") {
      const [counts] = await pool.execute(
        `SELECT (SELECT COUNT(*) FROM favourite_vendors WHERE user_id = ?) AS vendors,
                (SELECT COUNT(*) FROM saved_events WHERE user_id = ?) AS events`,
        [req.user.id, req.user.id],
      );
      return res.json({ role: "visitor", counts: counts[0] });
    }

    if (req.user.role === "stallholder") {
      const [vendors] = await pool.execute(
        `SELECT id, business_name AS businessName, application_status AS status,
                stall_number AS stall, profile_views AS profileViews,
                direction_requests AS directionRequests
         FROM vendors WHERE owner_id = ? ORDER BY id DESC LIMIT 1`,
        [req.user.id],
      );
      return res.json({ role: "stallholder", vendor: vendors[0] || null });
    }

    if (req.user.role === "organiser") {
      const [counts] = await pool.execute(
        `SELECT COUNT(*) AS applications
         FROM vendors WHERE application_status = 'pending'`,
      );
      const [vendors] = await pool.execute(
        "SELECT COUNT(*) AS approvedVendors FROM vendors WHERE application_status = 'approved'",
      );
      const [events] = await pool.execute("SELECT COUNT(*) AS events FROM events");
      return res.json({
        role: "organiser",
        counts: { ...counts[0], ...vendors[0], ...events[0] },
      });
    }

    return res.status(403).json({ message: "Your account role is not supported." });
  } catch (error) {
    return next(error);
  }
});

export default router;
