// Import Express Router so I can create routes for authentication.
import { Router } from "express";

// Import bcryptjs to securely hash passwords and compare them during login.
import bcrypt from "bcryptjs";

// Import jsonwebtoken to create and verify authentication tokens.
import jwt from "jsonwebtoken";

// Import functions from the User model to create and find users
// and retrieve or update their password hashes.
import { createUser, findUserByEmail, getPasswordHash, setPasswordHash } from "../models/User.js";

// Import authentication middleware to check whether a user is logged in.
import { authenticate } from "../middleware/auth.js";

// Create a new router to hold the authentication routes.
const router = Router();

// Set the name of the cookie that will store the authentication token.
const COOKIE_NAME = "authToken";

// Calculate how many milliseconds are in one week.
// This is used when the user selects "Remember me".
const ONE_WEEK = 7 * 24 * 60 * 60 * 1000;

// Set the security options for the authentication cookie.
const cookieOptions = {
  httpOnly: true, // Prevent JavaScript in the browser from reading the cookie.
  sameSite: "lax", // Help protect against certain cross-site request attacks.
  secure: process.env.NODE_ENV === "production", // Only send the cookie over HTTPS in production.
  path: "/", // Make the cookie available across the whole website.
};

// Get the frontend website address from the environment variables.
// If it is not set, use the local development address.
const CLIENT_URL = process.env.CLIENT_URL || "http://localhost:5173";

// Regular expression used to check whether an email has a basic valid format.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Message explaining the password requirements.
const PASSWORD_RULE = "Use at least 8 characters, including a number and a symbol.";

// Error response used when a password reset link is invalid or expired.
const INVALID_LINK = { message: "This reset link is invalid or has expired." };

// Check that a value is a string and remove extra spaces.
// If it is not a string, return an empty string.
const text = (value) => (typeof value === "string" ? value.trim() : "");

// Check whether a password meets the required security rules.
// It must have at least 8 characters, one number and one special character.
const isStrongPassword = (password) =>
  password.length >= 8 && /\d/.test(password) && /[^A-Za-z0-9]/.test(password);

// Create a version of the user object containing only information
// that is safe to send back to the frontend.
// Password hashes and other private information are not included.
function publicUser({ id, name, firstName, lastName, email, role }) {
  return { id, name, firstName, lastName, email, role };
}

// Create a JWT token when a user successfully signs in.
// With "Remember me", the login lasts for one week.
// Without it, the token expires after one day.
function signIn(res, user, remember = true) {

  // Create a signed JWT containing the user's ID.
  // The token is valid for 7 days or 1 day depending on the remember option.
  const token = jwt.sign(
    { userId: user.id },
    process.env.JWT_SECRET,
    { expiresIn: remember ? "7d" : "1d" }
  );

  // Store the token in a browser cookie.
  // If remember is selected, set the cookie to last for one week.
  // Otherwise, use the cookie without setting a fixed browser expiry time.
  res.cookie(COOKIE_NAME, token, remember ? { ...cookieOptions, maxAge: ONE_WEEK } : cookieOptions);
}

// Create a secret for password reset tokens using the JWT secret
// and the user's current password hash.
// When the password changes, the hash changes too, making old reset links invalid.
const resetSecret = (passwordHash) => process.env.JWT_SECRET + passwordHash;


// POST route allowing a new user to register an account.
router.post("/register", async (req, res, next) => {

  // Get the first name from the request and remove extra spaces.
  const firstName = text(req.body?.firstName);

  // Get the last name from the request and remove extra spaces.
  const lastName = text(req.body?.lastName);

  // Get the email address, remove extra spaces and convert it to lowercase.
  const email = text(req.body?.email).toLowerCase();

  // Get the password from the request.
  // Do not trim it because spaces can be part of a password.
  const password = typeof req.body?.password === "string" ? req.body.password : "";

  // Check whether the user has accepted the terms and privacy notice.
  const acceptedTerms = req.body?.acceptedTerms === true;

  // Check that both names have been entered and are no longer than 100 characters.
  if (!firstName || !lastName || firstName.length > 100 || lastName.length > 100) {
    return res.status(400).json({ message: "Enter a first and last name, up to 100 characters each." });
  }

  // Check that the email address follows the required format.
  if (!EMAIL_PATTERN.test(email)) {
    return res.status(400).json({ message: "Enter a valid email address." });
  }

  // Check that the password meets the minimum security requirements.
  if (!isStrongPassword(password)) {
    return res.status(400).json({ message: PASSWORD_RULE });
  }

  // Make sure the user has accepted the terms before creating the account.
  if (!acceptedTerms) {
    return res.status(400).json({ message: "Accept the terms and privacy notice to create an account." });
  }

  try {
    // Hash the password using bcrypt before saving it.
    // The number 12 controls the hashing cost (work factor).
    const passwordHash = await bcrypt.hash(password, 12);

    // Create the new user in the database using the User model.
    const user = await createUser({ firstName, lastName, email, passwordHash });

    // Automatically sign the user in after successful registration.
    signIn(res, user);

    // Return a 201 status because a new account has been created.
    // Only send the public user information back to the frontend.
    res.status(201).json({ user: publicUser(user) });

  } catch (error) {

    // Check whether the email address is already registered.
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({ message: "An account with that email already exists." });
    }

    // Pass any other errors to Express.
    next(error);
  }
});


// POST route allowing an existing user to log in.
router.post("/login", async (req, res, next) => {

  // Get the email address, remove extra spaces and convert it to lowercase.
  const email = text(req.body?.email).toLowerCase();

  // Get the password without removing spaces.
  const password = typeof req.body?.password === "string" ? req.body.password : "";

  // Check whether the user selected "Remember me".
  // If the value is not false, remember is treated as true.
  const remember = req.body?.rememberMe !== false;

  try {
    // Find the user in the database using their email address.
    const user = await findUserByEmail(email);

    // Check whether the user exists, has a password hash
    // and whether the entered password matches the stored hash.
    const passwordMatches = user?.passwordHash && (await bcrypt.compare(password, user.passwordHash));

    // If the account does not exist or the password is incorrect,
    // return an error message.
    if (!passwordMatches) {
      return res.status(401).json({ message: "Email or password is incorrect." });
    }

    // Create a login token and store it in the browser cookie.
    signIn(res, user, remember);

    // Send the user's public account information back to the frontend.
    res.json({ user: publicUser(user) });

  } catch (error) {
    // Pass any errors to Express.
    next(error);
  }
});


// POST route allowing users to request a password reset.
router.post("/forgot-password", async (req, res, next) => {

  // Get the email address and convert it to lowercase.
  const email = text(req.body?.email).toLowerCase();

  // Check that the email address follows the correct format.
  if (!EMAIL_PATTERN.test(email)) {
    return res.status(400).json({ message: "Enter a valid email address." });
  }

  try {
    // Look for an account with the supplied email address.
    const user = await findUserByEmail(email);

    // Only accounts with a password can reset one.
    if (user?.passwordHash) {

      // Create a password reset token containing the user's ID.
      // The token expires after one hour.
      const token = jwt.sign(
        { userId: user.id },
        resetSecret(user.passwordHash),
        { expiresIn: "1h" }
      );

      // This prototype does not have an email service connected.
      // Therefore, print the password reset link in the server terminal.
      console.log(`Password reset link for ${email}: ${CLIENT_URL}/reset-password?token=${token}`);
    }

    // Always return the same message, whether the account exists or not.
    // This prevents someone from checking which email addresses are registered.
    res.json({ message: "If that email belongs to an account, a reset link has been sent. It works once and expires in one hour." });

  } catch (error) {
    // Pass any errors to Express.
    next(error);
  }
});


// POST route allowing users to create a new password using their reset token.
router.post("/reset-password", async (req, res, next) => {

  // Get the password reset token sent by the frontend.
  const token = text(req.body?.token);

  // Get the new password without removing spaces.
  const password = typeof req.body?.password === "string" ? req.body.password : "";

  // Check that the new password meets the security requirements.
  if (!isStrongPassword(password)) {
    return res.status(400).json({ message: PASSWORD_RULE });
  }

  try {
    // Decode the token to retrieve the user ID.
    // jwt.decode reads the token information but does not verify its signature.
    const userId = jwt.decode(token)?.userId;

    // Retrieve the user's existing password hash from the database.
    // If there is no valid user ID, return null instead.
    const oldHash = userId ? await getPasswordHash(userId) : null;

    // Stop if the user does not have an existing password hash.
    if (!oldHash) return res.status(400).json(INVALID_LINK);

    // Verify that the reset token is valid and has not expired.
    // This also checks the signature using the old password hash.
    // An invalid or expired token will cause an error.
    jwt.verify(token, resetSecret(oldHash));

    // Hash the new password and save it in the database.
    // Changing the password hash also makes the old reset token invalid.
    await setPasswordHash(userId, await bcrypt.hash(password, 12));

    // Tell the user that their password has been successfully updated.
    res.json({ message: "Password updated. You can now sign in." });

  } catch (error) {

    // If the reset token is invalid or expired, return an error response.
    if (error instanceof jwt.JsonWebTokenError) return res.status(400).json(INVALID_LINK);

    // Pass any other errors to Express.
    next(error);
  }
});


// GET route allowing the frontend to check which user is currently logged in.
router.get("/me", authenticate, (req, res) => {

  // Return the logged-in user's public account information.
  // The authenticate middleware checks the login token first.
  res.json({ user: publicUser(req.user) });
});


// POST route allowing the user to log out.
router.post("/logout", (_req, res) => {

  // Remove the authentication cookie from the browser.
  // The cookie options must match the original cookie settings.
  res.clearCookie(COOKIE_NAME, cookieOptions);

  // Send a message confirming that the user has signed out.
  res.json({ message: "Signed out." });
});


// Export the router so it can be connected to the main Express application.
export default router;