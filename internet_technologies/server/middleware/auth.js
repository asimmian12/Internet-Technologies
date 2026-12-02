// Import the jsonwebtoken library.
// This is used to check and verify authentication tokens (JWTs).
import jwt from "jsonwebtoken";

// Import the function that finds a user in the database using their ID.
import { findUserById } from "../models/User.js";

// Create a message that will be sent back when someone needs to sign in.
const signInMessage = { message: "Sign in to continue." };

// Create an authentication function.
// This checks whether the user is signed in before allowing them to access a protected route.
// async allows us to use await when getting information from the database.
export async function authenticate(req, res, next) {
  try {

    // Get the authorisation information from the request headers.
    const header = req.headers.authorization;

    // Check whether the header contains a Bearer token.
    // If it does, slice(7) removes the word "Bearer " and keeps the actual token.
    // If there is no Bearer token, try to get the token from the browser's cookies instead.
    const token = header?.startsWith("Bearer ") ? header.slice(7) : req.cookies.authToken;

    // Check whether a token was provided.
    // If there is no token, send a 401 response asking the user to sign in.
    if (!token) return res.status(401).json(signInMessage);

    // Verify the token using the secret key stored in the environment variables.
    // If the token is valid, get the userId stored inside it.
    const { userId } = jwt.verify(token, process.env.JWT_SECRET);

    // Find the user in the database using the userId from the token.
    const user = await findUserById(userId);

    // Check whether the user actually exists in the database.
    // If no user is found, send a 401 response.
    if (!user) return res.status(401).json(signInMessage);

    // Attach the user's information to the request.
    // This allows other functions to access the signed-in user's details.
    req.user = user;

    // Move on to the next function or route because authentication was successful.
    next();

  } catch (error) {

    // Check whether the error happened because the JWT token was invalid or expired.
    // If it was, send a 401 response asking the user to sign in.
    if (error instanceof jwt.JsonWebTokenError) return res.status(401).json(signInMessage);

    // If it was another type of error, pass it to Express's error-handling middleware.
    next(error);
  }
}

// Create a function that checks whether a signed-in user has the correct role.
// The ...roles parameter allows us to pass one or more roles into this function.
export function requireRole(...roles) {

  // Return middleware that checks the user's role before allowing access.
  return (req, res, next) => {

    // Check whether the user's role is included in the list of allowed roles.
    // req.user?.role gets the user's role if req.user exists.
    // If the role is not allowed, send a 403 response.
    if (!roles.includes(req.user?.role)) {
      return res.status(403).json({ message: "You do not have permission to do that." });
    }

    // If the user's role is allowed, continue to the next function or route.
    next();
  };
}