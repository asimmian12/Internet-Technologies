
import { Router } from "express";
import { pool } from "../config/database.js";
import { authenticate, requireRole } from "../middleware/auth.js";

// Create a router to handle messaging-related requests.
const router = Router();

// Only logged-in stallholders and organisers can use these routes.
// Other user roles are not allowed to access the messaging system.
router.use(authenticate, requireRole("stallholder", "organiser"));

// Decide which type of user the current user is allowed to message.
// Organisers can message stallholders.
// Stallholders can message organisers.
const otherRole = (user) => (user.role === "organiser" ? "stallholder" : "organiser");

// GET route to retrieve the people the current user is allowed to message.
router.get("/recipients", async (req, res) => {

  // Find users who have the opposite role to the currently logged-in user.
  const [recipients] = await pool.execute(
    `SELECT id, CONCAT(first_name, ' ', last_name) AS name
     FROM users WHERE role = ?
     ORDER BY first_name, last_name LIMIT 200`,
    [otherRole(req.user)],
  );

  // Return the list of available recipients as JSON.
  res.json({ recipients });
});

// GET route to retrieve messages sent and received by the current user.
// Messages are displayed with the newest messages first.
router.get("/", async (req, res) => {

  // Get the ID of the currently logged-in user.
  const me = req.user.id;

  // Retrieve messages where the current user is either the sender or recipient.
  const [rows] = await pool.execute(
    `SELECT m.id, m.body, m.sent_at AS sentAt, m.read_at AS readAt,

            // Check whether the current user sent the message.
            m.sender_id = ? AS sentByMe,

            // Get the name of the other person in the conversation.
            CONCAT(u.first_name, ' ', u.last_name) AS otherName

     FROM messages m

     // Join the users table to retrieve the other person's name.
     // IF checks who sent the message so the correct other user is selected.
     JOIN users u ON u.id = IF(m.sender_id = ?, m.recipient_id, m.sender_id)

     // Only retrieve messages sent or received by the current user.
     WHERE m.sender_id = ? OR m.recipient_id = ?

     // Display the newest messages first and limit the results to 100.
     ORDER BY m.sent_at DESC LIMIT 100`,
    [me, me, me, me],
  );

  // Mark received messages as read when the user opens their inbox.
  // Only messages that have not already been marked as read are updated.
  // The messages retrieved above still contain their original read status.
  await pool.execute(
    "UPDATE messages SET read_at = CURRENT_TIMESTAMP WHERE recipient_id = ? AND read_at IS NULL",
    [me],
  );

  // Return the messages as JSON.
  // Convert sentByMe into a proper JavaScript boolean (true or false).
  res.json({ messages: rows.map((row) => ({ ...row, sentByMe: Boolean(row.sentByMe) })) });
});

// POST route to send a new message to another user.
router.post("/", async (req, res) => {

  // Get the recipient's ID from the submitted request body.
  // Number() converts the value into a number.
  const recipientId = Number(req.body?.recipientId);

  // Get the message text.
  // Check that it is a string and remove unnecessary spaces.
  const body = typeof req.body?.body === "string" ? req.body.body.trim() : "";

  // Check that the recipient ID is a valid positive whole number.
  if (!Number.isInteger(recipientId) || recipientId < 1) {
    return res.status(400).json({ message: "Choose who to send the message to." });
  }

  // Check that the message is not empty and does not exceed 2,000 characters.
  if (!body || body.length > 2000) {
    return res.status(400).json({ message: "Write a message of up to 2,000 characters." });
  }

  // Insert the new message into the database.
  // The SELECT checks that the recipient exists and has the correct role.
  // This ensures users can only message someone with the opposite role.
  const [result] = await pool.execute(
    `INSERT INTO messages (sender_id, recipient_id, body)
     SELECT ?, id, ? FROM users WHERE id = ? AND role = ?`,
    [req.user.id, body, recipientId, otherRole(req.user)],
  );

  // Check whether the message was successfully inserted.
  // If no matching recipient was found, no message was created.
  if (result.affectedRows === 0) {
    return res.status(404).json({ message: "Recipient not found." });
  }

  // Return HTTP 201 to confirm that the message was successfully sent.
  res.status(201).json({ message: "Message sent." });
});

// Make this router available to the main Express application.
export default router;