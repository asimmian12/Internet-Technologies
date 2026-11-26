import "dotenv/config";
import express from "express";
import cookieParser from "cookie-parser";
import { initializeDatabase, pool } from "./config/database.js";
import authRoutes from "./routes/auth.js";
import vendorRoutes from "./routes/vendors.js";
import eventRoutes from "./routes/events.js";
import accountRoutes from "./routes/account.js";
import marketRoutes from "./routes/market.js";

const app = express();
const port = process.env.PORT || 3001;

if (!process.env.MYSQL_HOST || !process.env.MYSQL_USER || !process.env.MYSQL_DATABASE) {
  throw new Error("Set MYSQL_HOST, MYSQL_USER, and MYSQL_DATABASE in the .env file.");
}
if (!process.env.JWT_SECRET) {
  throw new Error("JWT_SECRET is required. Add it to the .env file.");
}

app.use(express.json({ limit: "10kb" }));
app.use(cookieParser());
app.use("/api/auth", authRoutes);
app.use("/api/vendors", vendorRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/account", accountRoutes);
app.use("/api/market", marketRoutes);
app.use((error, _req, res, next) => {
  console.error(error);
  if (res.headersSent) return next(error);
  res.status(500).json({ message: "Something went wrong. Please try again." });
});

try {
  await initializeDatabase();
  app.listen(port, () => {
    console.log(`Auth API listening on http://localhost:${port}`);
  });
} catch (error) {
  console.error("Could not connect to MySQL:", error.message);
  await pool.end();
  process.exitCode = 1;
}
