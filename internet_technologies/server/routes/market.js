import { Router } from "express";
import { market } from "../config/market.js";

const router = Router();

router.get("/", (_req, res) => {
  res.json({ market });
});

export default router;