// Import Express Router so we can create routes for this part of the application.
import { Router } from "express";

// Import the database connection so we can run SQL queries.
import { pool } from "../config/database.js";

// Import middleware to check whether a user is logged in and has the correct role.
import { authenticate, requireRole } from "../middleware/auth.js";

// Create a new router to hold all the routes in this file.
const router = Router();

// Make sure a user is logged in before they can access any route in this file.
router.use(authenticate);

// Check that a value is a string and remove any extra spaces from the beginning and end.
// If it is not a string, return an empty string instead.
const text = (value) => (typeof value === "string" ? value.trim() : "");

// GET route to retrieve the user's saved favourite vendors and events.
router.get("/favourites", async (req, res, next) => {
  try {
    // Get the user's favourite vendors from the database.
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
      // Only retrieve favourites belonging to the currently logged-in user.
      [req.user.id],
    );

    // Get the events that the user has saved.
    const [events] = await pool.execute(
      `SELECT e.id, e.name AS title, DATE_FORMAT(e.event_date, '%Y-%m-%d') AS date,
              TIME_FORMAT(e.start_time, '%H:%i') AS start, e.venue_name AS place
       FROM saved_events s
       JOIN events e ON e.id = s.event_id
       WHERE s.user_id = ?
       ORDER BY e.event_date, e.start_time`,
      // Use the logged-in user's ID to find their saved events.
      [req.user.id],
    );

    // Send both the favourite vendors and saved events back as JSON.
    return res.json({ vendors, events });
  } catch (error) {
    // Pass any errors to Express so the application's error handler can deal with them.
    return next(error);
  }
});

// GET route to retrieve announcements that are relevant to the logged-in user.
router.get("/announcements", async (req, res, next) => {
  try {
    // Add an "s" to the user's role to match the audience names in the database.
    const audience = `${req.user.role}s`;

    // Retrieve announcements intended for everyone or for this user's audience.
    const [announcements] = await pool.execute(
      `SELECT id, title, message, target_audience AS audience, created_at AS createdAt
       FROM notifications
       WHERE (? = 'organisers' OR target_audience IN ('all', ?))
         AND (expires_at IS NULL OR expires_at > CURRENT_TIMESTAMP)
       ORDER BY created_at DESC
       LIMIT 50`,
      // Pass the audience twice because it is used twice in the SQL query.
      [audience, audience],
    );

    // Send the announcements back to the frontend.
    return res.json({ announcements });
  } catch (error) {
    // Pass any errors to Express.
    return next(error);
  }
});

// POST route to create a new announcement.
// Only users with the organiser role are allowed to access this route.
router.post("/announcements", requireRole("organiser"), async (req, res, next) => {
  // Get the announcement title and remove unnecessary spaces.
  const title = text(req.body?.title);

  // Get the announcement message and remove unnecessary spaces.
  const message = text(req.body?.message);

  // Get the audience that the announcement should be sent to.
  const audience = req.body?.audience;

  // Check that the title and message have been provided and are not too long.
  if (!title || title.length > 150 || !message || message.length > 4000) {
    // Return a 400 error if the information is missing or exceeds the character limits.
    return res.status(400).json({ message: "Enter a title (up to 150 characters) and a message (up to 4,000 characters)." });
  }

  // Check that the selected audience is one of the allowed options.
  if (!["all", "visitors", "stallholders"].includes(audience)) {
    return res.status(400).json({ message: "Choose a valid audience." });
  }

  try {
    // Save the new announcement in the notifications table.
    const [result] = await pool.execute(
      `INSERT INTO notifications (title, message, target_audience, created_by)
       VALUES (?, ?, ?, ?)`,
      // Use the organiser's ID to record who created the announcement.
      [title, message, audience, req.user.id],
    );

    // Return a 201 status to show that the announcement was successfully created.
    // insertId contains the ID of the newly created announcement.
    return res.status(201).json({
      announcement: { id: result.insertId, title, message, audience },
    });
  } catch (error) {
    // Pass any errors to Express.
    return next(error);
  }
});

// POST route allowing visitors to submit an application to become a vendor.
router.post("/vendor-applications", requireRole("visitor"), async (req, res, next) => {
  // Get the business name and remove extra spaces.
  const businessName = text(req.body?.businessName);

  // Get the selected business category.
  const category = text(req.body?.category);

  // Get the business description.
  const description = text(req.body?.description);

  // Get the requested stall number.
  const stallNumber = text(req.body?.stallNumber);

  // Get the contact email, remove extra spaces and convert it to lowercase.
  const email = text(req.body?.contactEmail).toLowerCase();

  // Check that the required information has been provided.
  // Also make sure the business name and description are within their character limits.
  if (!businessName || businessName.length > 150 || !category || !description || description.length > 4000) {
    return res.status(400).json({ message: "Enter a business name, category and description." });
  }

  // Check that the contact email follows a basic email address format.
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ message: "Enter a valid contact email address." });
  }

  // Check that the stall number does not exceed 10 characters.
  if (stallNumber.length > 10) {
    return res.status(400).json({ message: "Stall number can be up to 10 characters." });
  }

  try {
    // Check whether this visitor already has a pending application or an approved vendor listing.
    const [existing] = await pool.execute(
      `SELECT id FROM vendors
       WHERE owner_id = ? AND application_status IN ('pending', 'approved')
       LIMIT 1`,
      [req.user.id],
    );

    // If an existing application or approved listing is found, stop the request.
    if (existing.length) {
      return res.status(409).json({ message: "You already have an application or approved listing." });
    }

    // Insert the new vendor application into the database.
    // The SELECT statement finds the category ID using the category name provided.
    const [result] = await pool.execute(
      `INSERT INTO vendors (owner_id, business_name, category_id, description, stall_number, contact_email)
       SELECT ?, ?, id, ?, ?, ?
       FROM categories
       WHERE name = ? AND applies_to = 'vendor'`,
      // Provide the visitor's ID and the application information.
      [req.user.id, businessName, description, stallNumber || null, email, category],
    );

    // If no row was inserted, the selected category was not found or was not a vendor category.
    if (result.affectedRows === 0) {
      return res.status(400).json({ message: "Choose one of the listed vendor categories." });
    }

    // Return a 201 status to confirm that the application has been submitted.
    return res.status(201).json({ message: "Your application has been sent for review." });
  } catch (error) {
    // Check whether the error happened because the requested stall number is already taken.
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({ message: "That stall number is already taken." });
    }

    // Pass any other errors to Express.
    return next(error);
  }
});

// GET route allowing a user to check the status of their own vendor application.
router.get("/my-application", async (req, res, next) => {
  try {
    // Find the latest vendor application submitted by the logged-in user.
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

    // Return the application if one exists.
    // If the user has no application, return null instead.
    return res.json({ application: applications[0] || null });
  } catch (error) {
    // Pass any errors to Express.
    return next(error);
  }
});

// GET route allowing organisers to view all vendor applications waiting for approval.
router.get("/vendor-applications", requireRole("organiser"), async (_req, res, next) => {
  try {
    // Retrieve applications that are currently waiting for a decision.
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

    // Send the list of pending applications back to the frontend.
    return res.json({ applications });
  } catch (error) {
    // Pass any errors to Express.
    return next(error);
  }
});

// PATCH route allowing an organiser to approve or reject a vendor application.
// The application ID is included in the URL.
router.patch("/vendor-applications/:id", requireRole("organiser"), async (req, res, next) => {
  // Get the application ID from the URL.
  const { id } = req.params;

  // Get the new application status from the request body.
  const { status } = req.body ?? {};

  // Check that the ID contains only numbers and that the status is valid.
  if (!/^\d+$/.test(id) || !["approved", "rejected"].includes(status)) {
    return res.status(400).json({ message: "Choose approved or rejected." });
  }

  // Start a database transaction.
  // This makes sure all database changes succeed together or are rolled back.
  const connection = await pool.getConnection();
  try {
    // Begin the transaction before making any database changes.
    await connection.beginTransaction();

    // Update the application status, but only if the application is still pending.
    const [result] = await connection.execute(
      "UPDATE vendors SET application_status = ? WHERE id = ? AND application_status = 'pending'",
      [status, id],
    );

    // If no application was updated, it may not exist or may no longer be pending.
    if (result.affectedRows === 0) {
      // Cancel the transaction because there is nothing to update.
      await connection.rollback();
      return res.status(404).json({ message: "Pending application not found." });
    }

    // If the application is approved, change the applicant's account role to stallholder.
    if (status === "approved") {
      await connection.execute(
        "UPDATE users SET role = 'stallholder' WHERE id = (SELECT owner_id FROM vendors WHERE id = ?)",
        [id],
      );
    }

    // If the application is rejected, remove the stall number.
    // This makes the stall number available for another vendor.
    if (status === "rejected") {
      await connection.execute("UPDATE vendors SET stall_number = NULL WHERE id = ?", [id]);
    }

    // Save all the database changes because the transaction has succeeded.
    await connection.commit();

    // Send a response confirming whether the application was approved or rejected.
    return res.json({ message: `Application ${status}.` });
  } catch (error) {
    // If something goes wrong, undo all database changes made during the transaction.
    await connection.rollback();

    // Pass the error to Express.
    return next(error);
  } finally {
    // Release the database connection so it can be used by another request.
    connection.release();
  }
});

// GET route to retrieve dashboard information based on the user's account role.
router.get("/dashboard", async (req, res, next) => {
  // Get the logged-in user's ID and account role.
  const { id, role } = req.user;

  try {
    // If the logged-in user is a visitor, retrieve their saved items.
    if (role === "visitor") {
      const [rows] = await pool.execute(
        `SELECT (SELECT COUNT(*) FROM favourite_vendors WHERE user_id = ?) AS vendors,
                (SELECT COUNT(*) FROM saved_events WHERE user_id = ?) AS events`,
        // Count the visitor's favourite vendors and saved events.
        [id, id],
      );

      // Return the visitor's role and their saved item counts.
      return res.json({ role, counts: rows[0] });
    }

    // If the logged-in user is a stallholder, retrieve their vendor information.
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

      // Return the stallholder's role and vendor information.
      // If no vendor listing is found, return null.
      return res.json({ role, vendor: rows[0] || null });
    }

    // If the logged-in user is an organiser, retrieve overall application and event counts.
    if (role === "organiser") {
      const [rows] = await pool.execute(
        `SELECT (SELECT COUNT(*) FROM vendors WHERE application_status = 'pending') AS applications,
                (SELECT COUNT(*) FROM vendors WHERE application_status = 'approved') AS approvedVendors,
                (SELECT COUNT(*) FROM events) AS events`,
      );

      // Return the organiser's role and the dashboard counts.
      return res.json({ role, counts: rows[0] });
    }

    // If the user's role does not match any of the supported roles, deny access.
    return res.status(403).json({ message: "Your account role is not supported." });
  } catch (error) {
    // Pass any errors to Express.
    return next(error);
  }
});

// Export the router so it can be connected to the main Express application.
export default router;