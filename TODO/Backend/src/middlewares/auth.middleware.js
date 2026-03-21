import jwt from "jsonwebtoken";
import { User } from "../models/user.model.js";
import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

// verifyJWT checks if the incoming request has a valid access token.
// If valid, it attaches the user object to req.user for use in controllers.
// Protect any route by adding verifyJWT as middleware before the controller.

export const verifyJWT = asyncHandler(async (req, _, next) => {
  // Token can come from cookies (web) or Authorization header (mobile/API)
  const token =
    req.cookies?.accessToken ||
    req.header("Authorization")?.replace("Bearer ", "");

  if (!token) {
    throw new ApiError(401, "Unauthorized: No token provided");
  }

  // Verify the token using our secret key
  let decodedToken;
  try {
    decodedToken = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);
  } catch (err) {
    throw new ApiError(401, "Unauthorized: Invalid or expired token");
  }

  // Find the user from DB (excludes password & refreshToken via model schema)
  const user = await User.findById(decodedToken._id);
  if (!user) {
    throw new ApiError(401, "Unauthorized: User not found");
  }

  req.user = user; // Attach user to request — available in all next middleware/controllers
  next();
});