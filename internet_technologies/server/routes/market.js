
import { Router } from "express";
import { market } from "../config/market.js";

// Create a router to handle market-related requests.
const router = Router();

// GET route to retrieve the market information.
// Anyone can access this route.
router.get("/", (_req, res) => {

  // Send the market information back to the frontend as JSON.
  // The market data is imported from the market.js configuration file.
  res.json({ market });
});

// Make this router available to the main Express application.
export default router;