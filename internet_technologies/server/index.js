// Load environment variables from the .env file.
import "dotenv/config";
import express from "express";
import cookieParser from "cookie-parser";
import { pool } from "./config/database.js";
// Import the different groups of API routes.
import authRoutes from "./routes/auth.js";
import vendorRoutes from "./routes/vendors.js";
import eventRoutes from "./routes/events.js";
import accountRoutes from "./routes/account.js";
import marketRoutes from "./routes/market.js";
import messageRoutes from "./routes/messages.js";

import weatherRoutes from "./routes/weather.js";

// List the environment variables that must be available for the server to work.
const required = ["MYSQL_HOST", "MYSQL_USER", "MYSQL_DATABASE", "JWT_SECRET"];

// Check whether any of the required environment variables are missing.
const missing = required.filter((name) => !process.env[name]);

// Stop the application if any required variables are missing.
if (missing.length > 0) {
  throw new Error(`Missing in .env file: ${missing.join(", ")}`);
}

// Create the Express application.
const app = express();

// Use the port from the .env file, or use 3001 if no port is specified.
const port = process.env.PORT || 3001;

// Allow the server to receive JSON data in request bodies.
// The 10kb limit helps prevent very large requests.
app.use(express.json({ limit: "10kb" }));

// Allow Express to read cookies sent by the browser.
app.use(cookieParser());

// Connect each group of routes to its API address.
app.use("/api/auth", authRoutes);
app.use("/api/vendors", vendorRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/account", accountRoutes);
app.use("/api/market", marketRoutes);
app.use("/api/messages", messageRoutes);
app.use("/api/weather", weatherRoutes);

// Handle errors that occur while processing API requests.
app.use((error, _req, res, next) => {
  // Print the full error in the server terminal to help with debugging.
  console.error(error);

  // If the response has already been sent, pass the error to Express.
  if (res.headersSent) return next(error);

  // Send a general error message to the client.
  res.status(500).json({ message: "Something went wrong. Please try again." });
});

// Check the database connection before starting the server.
try {
  // Run a simple SQL query to check that MySQL is responding.
  await pool.query("SELECT 1");

  // Start the server and display its address in the terminal.
  app.listen(port, () => console.log(`API running on http://localhost:${port}`));
} catch (error) {
  // Display an error if the server cannot connect to MySQL.
  console.error("Could not connect to MySQL:", error.message);

  // Close the database connection pool.
  await pool.end();

  // Set the process exit code to show that the application failed to start.
  process.exitCode = 1;
}
