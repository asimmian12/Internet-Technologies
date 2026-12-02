
import { Router } from "express";
import { pool } from "../config/database.js";
import { authenticate, requireRole } from "../middleware/auth.js";

// Create a router to handle vendor-related requests.
const router = Router();

// Express 5 automatically passes errors from async routes
// to the error-handling middleware.
// This means we do not need to add try/catch to every route.

// Check the vendor ID whenever a route contains :id.
// This runs before the route handler.
router.param("id", (req, res, next, id) => {

  // Check that the ID contains only numbers.
  if (!/^\d+$/.test(id)) {
    return res.status(400).json({ message: "Invalid vendor." });
  }

  // If the ID is valid, continue to the route handler.
  next();
});

// A reusable function to return a 404 response
// when a vendor cannot be found.
const notFound = (res) => res.status(404).json({ message: "Vendor not found." });

// Remove unnecessary spaces from text and limit it to 100 characters.
// If the value is not a string, return an empty string.
const cleanText = (value) =>
  typeof value === "string" ? value.trim().slice(0, 100) : "";

// Remove unnecessary spaces from a string.
// If the value is not a string, return an empty string.
const text = (value) => (typeof value === "string" ? value.trim() : "");

// Check that a URL is a valid web address starting with http:// or https://.
// This prevents other types of links, such as javascript:, from being accepted.
const isWebUrl = (value) => typeof value === "string" && value.length <= 255 && /^https?:\/\/\S+$/i.test(value);

// SQL query used to retrieve the main vendor information.
// It also retrieves the vendor's category and first image.
// Only approved vendors are included.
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

// GET route to retrieve a list of approved vendors.
// Users can optionally search for vendors or filter by category.
router.get("/", async (req, res) => {

  // Get the search term and category from the URL query parameters.
  // Remove unnecessary spaces and limit their length.
  const search = cleanText(req.query.search);
  const category = cleanText(req.query.category);

  // Start with the main vendor SQL query.
  let sql = vendorSelect;

  // Store values that will be inserted into the SQL query.
  const values = [];

  // If a search term was provided, search vendor names,
  // descriptions and category names.
  if (search) {
    const like = `%${search}%`;

    // LIKE allows the search to match part of a word or phrase.
    sql += " AND (v.business_name LIKE ? OR v.description LIKE ? OR c.name LIKE ?)";

    // Add the search term for each of the three search conditions.
    values.push(like, like, like);
  }

  // If a category was selected, only show vendors in that category.
  if (category) {
    sql += " AND c.name = ?";

    // Add the selected category to the SQL values.
    values.push(category);
  }

  // Sort vendors alphabetically and limit the results to 100.
  sql += " ORDER BY v.business_name LIMIT 100";

  // Run the SQL query using the search and category values.
  const [vendors] = await pool.execute(sql, values);

  // Return the list of vendors as JSON.
  res.json({ vendors });
});

// GET route to retrieve information about one specific vendor.
router.get("/:id", async (req, res) => {

  // Retrieve the vendor using the ID from the URL.
  // The main vendor query only returns approved vendors.
  const [vendors] = await pool.execute(`${vendorSelect} AND v.id = ?`, [req.params.id]);

  // If no matching vendor was found, return a 404 response.
  if (vendors.length === 0) return notFound(res);

  // Retrieve all images belonging to this vendor.
  const [images] = await pool.execute(
    "SELECT image_url FROM vendor_images WHERE vendor_id = ? ORDER BY sort_order",
    [req.params.id],
  );

  // Increase the vendor's profile view count by one.
  // This records that someone has viewed the vendor's profile.
  await pool.execute(
    "UPDATE vendors SET profile_views = profile_views + 1 WHERE id = ?",
    [req.params.id],
  );

  // Return the vendor information together with all their image URLs.
  // map() extracts the image_url from each image record.
  res.json({ vendor: { ...vendors[0], images: images.map((i) => i.image_url) } });
});

// PUT route to update an existing vendor profile.
// Only logged-in stallholders are allowed to use this route.
router.put("/:id", authenticate, requireRole("stallholder"), async (req, res) => {

  // Find the owner of the vendor profile using its ID.
  const [vendors] = await pool.execute("SELECT owner_id FROM vendors WHERE id = ?", [req.params.id]);

  // If the vendor does not exist, return a 404 response.
  if (vendors.length === 0) return notFound(res);

  // Check whether the logged-in user owns this vendor profile.
  // Users cannot update another stallholder's profile.
  if (vendors[0].owner_id !== req.user.id) {
    return res.status(403).json({ message: "You do not have permission to do that." });
  }

  // Get the updated information from the request body.
  const businessName = text(req.body?.businessName);
  const description = text(req.body?.description);
  const email = text(req.body?.contactEmail).toLowerCase();
  const website = text(req.body?.website);

  // Get the social media links.
  // Use null if no social media information was provided.
  const social = req.body?.social ?? null; // Example: { "instagram": "https://..." }

  // Check that the business name and description have been provided.
  // Also check that they do not exceed their character limits.
  if (!businessName || businessName.length > 150 || !description || description.length > 4000) {
    return res.status(400).json({ message: "Enter a business name and a description." });
  }

  // Check that the contact email follows a basic email format.
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ message: "Enter a valid contact email address." });
  }

  // If a website was provided, check that it is a valid web address.
  if (website && !isWebUrl(website)) {
    return res.status(400).json({ message: "Website must start with http:// or https://." });
  }

  // If social media information was provided, validate it.
  if (social !== null) {

    // Check that social is an object rather than an array.
    // Object.values() retrieves all the social media links.
    const links = typeof social === "object" && !Array.isArray(social) ? Object.values(social) : null;

    // Check that there are no more than five links
    // and that every link is a valid web address.
    if (!links || links.length > 5 || !links.every(isWebUrl)) {
      return res.status(400).json({ message: "Social links must be web addresses, up to 5." });
    }
  }

  // Update the vendor's profile information in the database.
  // The stall number and application status are not changed.
  await pool.execute(
    `UPDATE vendors
     SET business_name = ?, description = ?, contact_email = ?, website = ?, social_media = ?
     WHERE id = ?`,
    [businessName, description, email, website || null, social && JSON.stringify(social), req.params.id],
  );

  // Confirm that the vendor profile has been updated.
  res.json({ message: "Profile updated." });
});

// GET route to retrieve feedback for a specific vendor.
router.get("/:id/feedback", async (req, res) => {

  // Retrieve feedback, including the rating, comment and submission date.
  // LEFT JOIN allows feedback to remain visible even if the user account
  // that submitted it has been deleted.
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

  // Return the feedback as JSON.
  res.json({ feedback });
});

// POST route to submit feedback for a vendor.
// The user must be logged in to submit feedback.
router.post("/:id/feedback", authenticate, async (req, res) => {

  // Get the rating from the request body and convert it into a number.
  const rating = Number(req.body?.rating);

  // Get the feedback comment.
  // Make sure it is a string and remove unnecessary spaces.
  const comment = typeof req.body?.comment === "string" ? req.body.comment.trim() : "";

  // Check that the rating is a whole number between 1 and 5.
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return res.status(400).json({ message: "Choose a rating from 1 to 5." });
  }

  // Make sure the feedback comment does not exceed 2,000 characters.
  if (comment.length > 2000) {
    return res.status(400).json({ message: "Feedback must be 2,000 characters or fewer." });
  }

  // Insert the feedback into the database.
  // The SELECT checks that the vendor exists and has been approved.
  const [result] = await pool.execute(
    `INSERT INTO feedback (user_id, vendor_id, rating, comment)
     SELECT ?, id, ?, ? FROM vendors
     WHERE id = ? AND application_status = 'approved'`,
    [req.user.id, rating, comment || null, req.params.id],
  );

  // If no feedback was inserted, the vendor was not found or approved.
  if (result.affectedRows === 0) return notFound(res);

  // Return HTTP 201 to confirm that the feedback was successfully submitted.
  res.status(201).json({ message: "Thank you for sharing your feedback." });
});

// PUT route to save or remove a vendor from the user's favourites.
router.put("/:id/favourite", authenticate, async (req, res) => {

  // Get the saved value from the request body.
  // It should be true to save the vendor or false to remove it.
  const saved = req.body?.saved;

  // Check that saved is a boolean value.
  if (typeof saved !== "boolean") {
    return res.status(400).json({ message: "Invalid favourite request." });
  }

  // If saved is true, add the vendor to the user's favourites.
  if (saved) {

    // Check that the vendor exists and has been approved.
    const [vendors] = await pool.execute(
      "SELECT id FROM vendors WHERE id = ? AND application_status = 'approved'",
      [req.params.id],
    );

    // If the vendor does not exist or is not approved, return a 404 response.
    if (vendors.length === 0) return notFound(res);

    // Insert the vendor into the user's favourites.
    // INSERT IGNORE prevents a duplicate entry if the vendor is already saved.
    await pool.execute(
      "INSERT IGNORE INTO favourite_vendors (user_id, vendor_id) VALUES (?, ?)",
      [req.user.id, req.params.id],
    );

  } else {
    // If saved is false, remove the vendor from the user's favourites.
    // Only the matching user's favourite record is deleted.
    await pool.execute(
      "DELETE FROM favourite_vendors WHERE user_id = ? AND vendor_id = ?",
      [req.user.id, req.params.id],
    );
  }

  // Return the current saved status to the frontend.
  res.json({ saved });
});

// POST route to record when someone requests directions to a vendor.
router.post("/:id/directions", async (req, res) => {

  // Increase the vendor's direction request count by one.
  // Only approved vendors can have their direction requests recorded.
  const [result] = await pool.execute(
    `UPDATE vendors SET direction_requests = direction_requests + 1
     WHERE id = ? AND application_status = 'approved'`,
    [req.params.id],
  );

  // If no vendor was updated, return a 404 response.
  if (result.affectedRows === 0) return notFound(res);

  // Confirm that the direction request has been recorded.
  res.json({ message: "Direction request recorded." });
});

// Make this router available to the main Express application.
export default router;