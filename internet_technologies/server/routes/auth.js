import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { createUser, findUserByEmail } from "../models/User.js";
import { authenticate } from "../middleware/auth.js";

const router = Router();

const COOKIE_NAME = "authToken";
const ONE_WEEK = 7 * 24 * 60 * 60 * 1000;
const cookieOptions = {
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
  path: "/",
};

// Trimmed string, or "" if the value is not a string
const text = (value) => (typeof value === "string" ? value.trim() : "");

function publicUser({ id, name, firstName, lastName, email, role }) {
  return { id, name, firstName, lastName, email, role };
}

function signIn(res, user) {
  const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET, { expiresIn: "7d" });
  res.cookie(COOKIE_NAME, token, { ...cookieOptions, maxAge: ONE_WEEK });
}

router.post("/register", async (req, res, next) => {
  const firstName = text(req.body?.firstName);
  const lastName = text(req.body?.lastName);
  const email = text(req.body?.email).toLowerCase();
  const password = typeof req.body?.password === "string" ? req.body.password : "";
  const acceptedTerms = req.body?.acceptedTerms === true;

  if (!firstName || !lastName || firstName.length > 100 || lastName.length > 100) {
    return res.status(400).json({ message: "Enter a first and last name, up to 100 characters each." });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ message: "Enter a valid email address." });
  }
  if (password.length < 8 || !/\d/.test(password) || !/[^A-Za-z0-9]/.test(password)) {
    return res.status(400).json({ message: "Use at least 8 characters, including a number and a symbol." });
  }
  if (!acceptedTerms) {
    return res.status(400).json({ message: "Accept the terms and privacy notice to create an account." });
  }

  try {
    const passwordHash = await bcrypt.hash(password, 12);
    const user = await createUser({ firstName, lastName, email, passwordHash });
    signIn(res, user);
    res.status(201).json({ user: publicUser(user) });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({ message: "An account with that email already exists." });
    }
    next(error);
  }
});

router.post("/login", async (req, res, next) => {
  const email = text(req.body?.email).toLowerCase();
  const password = typeof req.body?.password === "string" ? req.body.password : "";

  try {
    const user = await findUserByEmail(email);
    const passwordMatches = user?.passwordHash && (await bcrypt.compare(password, user.passwordHash));

    if (!passwordMatches) {
      return res.status(401).json({ message: "Email or password is incorrect." });
    }

    signIn(res, user);
    res.json({ user: publicUser(user) });
  } catch (error) {
    next(error);
  }
});

router.get("/me", authenticate, (req, res) => {
  res.json({ user: publicUser(req.user) });
});

router.post("/logout", (_req, res) => {
  res.clearCookie(COOKIE_NAME, cookieOptions);
  res.json({ message: "Signed out." });
});

export default router;