import "dotenv/config";
import express from "express";
import cookieParser from "cookie-parser";
import { pool } from "./config/database.js";
import authRoutes from "./routes/auth.js";
import vendorRoutes from "./routes/vendors.js";
import eventRoutes from "./routes/events.js";
import accountRoutes from "./routes/account.js";
import marketRoutes from "./routes/market.js";
import messageRoutes from "./routes/messages.js";

const required = ["MYSQL_HOST", "MYSQL_USER", "MYSQL_DATABASE", "JWT_SECRET"];
const missing = required.filter((name) => !process.env[name]);
if (missing.length > 0) {
  throw new Error(`Missing in .env file: ${missing.join(", ")}`);
}

const app = express();
const port = process.env.PORT || 3001;

app.use(express.json({ limit: "10kb" }));
app.use(cookieParser());

app.use("/api/auth", authRoutes);
app.use("/api/vendors", vendorRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/account", accountRoutes);
app.use("/api/market", marketRoutes);
app.use("/api/messages", messageRoutes);

app.use((error, _req, res, next) => {
  console.error(error);
  if (res.headersSent) return next(error);
  res.status(500).json({ message: "Something went wrong. Please try again." });
});

try {
  await pool.query("SELECT 1");
  app.listen(port, () => console.log(`API running on http://localhost:${port}`));
} catch (error) {
  console.error("Could not connect to MySQL:", error.message);
  await pool.end();
  process.exitCode = 1;
}