import jwt from "jsonwebtoken";
import { findUserById } from "../models/User.js";

export async function authenticate(req, res, next) {
  const token = req.cookies.authToken;
  if (!token) {
    return res.status(401).json({ message: "Sign in to continue." });
  }

  try {
    const { userId } = jwt.verify(token, process.env.JWT_SECRET);
    const user = await findUserById(userId);
    if (!user) {
      return res.status(401).json({ message: "Sign in to continue." });
    }

    req.user = user;
    return next();
  } catch (error) {
    if (error.name === "JsonWebTokenError" || error.name === "TokenExpiredError") {
      return res.status(401).json({ message: "Sign in to continue." });
    }
    return next(error);
  }
}

export function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ message: "You do not have permission to do that." });
    }
    return next();
  };
}
