
import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { createUser, findUserByEmail, getPasswordHash, setPasswordHash } from "../models/User.js";
import { authenticate } from "../middleware/auth.js";
import { sendEmail } from "../config/email.js";

const router = Router();

const COOKIE_NAME = "authToken";
const ONE_WEEK = 7 * 24 * 60 * 60 * 1000;

const cookieOptions = {
  httpOnly: true,
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
  path: "/",
};

const CLIENT_URL = process.env.CLIENT_URL || "http://localhost:5173";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const PASSWORD_RULE = "Use at least 8 characters, including a number and a symbol.";

const INVALID_LINK = { message: "This reset link is invalid or has expired." };

const text = (value) => (typeof value === "string" ? value.trim() : "");

const isStrongPassword = (password) =>
  password.length >= 8 && /\d/.test(password) && /[^A-Za-z0-9]/.test(password);

function publicUser({ id, name, firstName, lastName, email, role }) {
  return { id, name, firstName, lastName, email, role };
}

function signIn(res, user, remember = true) {
  const token = jwt.sign(
    { userId: user.id },
    process.env.JWT_SECRET,
    { expiresIn: remember ? "7d" : "1d" }
  );

  res.cookie(COOKIE_NAME, token, remember ? { ...cookieOptions, maxAge: ONE_WEEK } : cookieOptions);
}

const resetSecret = (passwordHash) => process.env.JWT_SECRET + passwordHash;


// Register a new account.
router.post("/register", async (req, res, next) => {
  const firstName = text(req.body?.firstName);
  const lastName = text(req.body?.lastName);
  const email = text(req.body?.email).toLowerCase();
  const password = typeof req.body?.password === "string" ? req.body.password : "";
  const acceptedTerms = req.body?.acceptedTerms === true;

  if (!firstName || !lastName || firstName.length > 100 || lastName.length > 100) {
    return res.status(400).json({ message: "Enter a first and last name, up to 100 characters each." });
  }

  if (!EMAIL_PATTERN.test(email)) {
    return res.status(400).json({ message: "Enter a valid email address." });
  }

  if (!isStrongPassword(password)) {
    return res.status(400).json({ message: PASSWORD_RULE });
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


// Log in to an existing account.
router.post("/login", async (req, res, next) => {
  const email = text(req.body?.email).toLowerCase();
  const password = typeof req.body?.password === "string" ? req.body.password : "";
  const remember = req.body?.rememberMe !== false;

  try {
    const user = await findUserByEmail(email);

    const passwordMatches = user?.passwordHash && (await bcrypt.compare(password, user.passwordHash));

    if (!passwordMatches) {
      return res.status(401).json({ message: "Email or password is incorrect." });
    }

    signIn(res, user, remember);

    res.json({ user: publicUser(user) });

  } catch (error) {
    next(error);
  }
});


// Request a password reset.
router.post("/forgot-password", async (req, res, next) => {
  // Trim and normalize the email address provided in the request body.
  const email = text(req.body?.email).toLowerCase();

  // Validate the email format using a regular expression. If invalid, respond with a 400 status and an error message.
  if (!EMAIL_PATTERN.test(email)) {
    // Respond with a 400 Bad Request status and a message indicating that the email address is invalid.
    return res.status(400).json({ message: "Enter a valid email address." });
  }

  try {
    // Find the user by email in the database.
    const user = await findUserByEmail(email);

    // If the user exists and has a password hash, generate a reset token and send the reset email.
    if (user?.passwordHash) {
      const token = jwt.sign(
        { userId: user.id },
        resetSecret(user.passwordHash),
        { expiresIn: "1h" }
      );

      // Generate the reset link to be sent in the email.
      const resetLink = `${CLIENT_URL}/reset-password?token=${token}`;

      try {
        await sendEmail({
          to: email,
          resetLink
        });
      } catch (emailError) {
        console.error("Password reset email could not be sent:", emailError.message);
      }
    }
    // Regardless of whether the email exists, respond with a generic message to avoid revealing account existence.
    res.json({
      message: "If that email belongs to an account, a reset link has been sent. It works once and expires in one hour."
    });
    
  } catch (error) {
    next(error);
  }
});


// Reset the password using a valid reset token.
router.post("/reset-password", async (req, res, next) => {
  const token = text(req.body?.token);
  const password = typeof req.body?.password === "string" ? req.body.password : "";

  if (!isStrongPassword(password)) {
    return res.status(400).json({ message: PASSWORD_RULE });
  }

  try {
    const userId = jwt.decode(token)?.userId;
    const oldHash = userId ? await getPasswordHash(userId) : null;

    if (!oldHash) return res.status(400).json(INVALID_LINK);

    jwt.verify(token, resetSecret(oldHash));

    await setPasswordHash(userId, await bcrypt.hash(password, 12));

    res.json({ message: "Password updated. You can now sign in." });

  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) return res.status(400).json(INVALID_LINK);

    next(error);
  }
});


// Check the currently logged-in user.
router.get("/me", authenticate, (req, res) => {
  res.json({ user: publicUser(req.user) });
});


// Log out.
router.post("/logout", (_req, res) => {
  res.clearCookie(COOKIE_NAME, cookieOptions);

  res.json({ message: "Signed out." });
});

export default router;
