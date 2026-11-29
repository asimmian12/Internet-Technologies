import jwt from "jsonwebtoken";
import { findUserById } from "../models/User.js";

const signInMessage = { message: "Sign in to continue." };

export async function authenticate(req, res, next) {
  try {
    const header = req.headers.authorization;
    const token = header?.startsWith("Bearer ") ? header.slice(7) : req.cookies.authToken;
    if (!token) return res.status(401).json(signInMessage);

    const { userId } = jwt.verify(token, process.env.JWT_SECRET);
    const user = await findUserById(userId);
    if (!user) return res.status(401).json(signInMessage);

    req.user = user;
    next();
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) return res.status(401).json(signInMessage);
    next(error);
  }
}

export function requireRole(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user?.role)) {
      return res.status(403).json({ message: "You do not have permission to do that." });
    }
    next();
  };
}