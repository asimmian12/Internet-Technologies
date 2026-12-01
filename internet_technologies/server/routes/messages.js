import { Router } from "express";
import { pool } from "../config/database.js";
import { authenticate, requireRole } from "../middleware/auth.js";

const router = Router();

// Messages are only between stallholders and organisers
router.use(authenticate, requireRole("stallholder", "organiser"));

// A stallholder writes to organisers, and an organiser writes to stallholders
const otherRole = (user) => (user.role === "organiser" ? "stallholder" : "organiser");

// The people this user is allowed to message
router.get("/recipients", async (req, res) => {
  const [recipients] = await pool.execute(
    `SELECT id, CONCAT(first_name, ' ', last_name) AS name
     FROM users WHERE role = ?
     ORDER BY first_name, last_name LIMIT 200`,
    [otherRole(req.user)],
  );
  res.json({ recipients });
});

// Messages this user sent or received, newest first
router.get("/", async (req, res) => {
  const me = req.user.id;
  const [rows] = await pool.execute(
    `SELECT m.id, m.body, m.sent_at AS sentAt, m.read_at AS readAt,
            m.sender_id = ? AS sentByMe,
            CONCAT(u.first_name, ' ', u.last_name) AS otherName
     FROM messages m
     JOIN users u ON u.id = IF(m.sender_id = ?, m.recipient_id, m.sender_id)
     WHERE m.sender_id = ? OR m.recipient_id = ?
     ORDER BY m.sent_at DESC LIMIT 100`,
    [me, me, me, me],
  );

  // Opening the inbox marks received messages as read (the response above still shows them as new)
  await pool.execute(
    "UPDATE messages SET read_at = CURRENT_TIMESTAMP WHERE recipient_id = ? AND read_at IS NULL",
    [me],
  );

  res.json({ messages: rows.map((row) => ({ ...row, sentByMe: Boolean(row.sentByMe) })) });
});

router.post("/", async (req, res) => {
  const recipientId = Number(req.body?.recipientId);
  const body = typeof req.body?.body === "string" ? req.body.body.trim() : "";

  if (!Number.isInteger(recipientId) || recipientId < 1) {
    return res.status(400).json({ message: "Choose who to send the message to." });
  }
  if (!body || body.length > 2000) {
    return res.status(400).json({ message: "Write a message of up to 2,000 characters." });
  }

  // Only inserts if the recipient exists and has the other role
  const [result] = await pool.execute(
    `INSERT INTO messages (sender_id, recipient_id, body)
     SELECT ?, id, ? FROM users WHERE id = ? AND role = ?`,
    [req.user.id, body, recipientId, otherRole(req.user)],
  );
  if (result.affectedRows === 0) {
    return res.status(404).json({ message: "Recipient not found." });
  }

  res.status(201).json({ message: "Message sent." });
});

export default router;