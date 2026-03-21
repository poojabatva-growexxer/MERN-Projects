import { ApiError } from "../utils/ApiError.js";

// Global error handler — must have exactly 4 parameters (err, req, res, next)
// Express identifies it as an error-handling middleware because of the 4th param.
// Register this LAST in app.js, after all routes.

const errorHandler = (err, req, res, next) => {
  // If it's already our ApiError, use it directly; otherwise wrap it
  let error = err;

  if (!(error instanceof ApiError)) {
    const statusCode = error.statusCode || 500;
    const message = error.message || "Internal Server Error";
    error = new ApiError(statusCode, message, error?.errors || [], err.stack);
  }

  const response = {
    statusCode: error.statusCode,
    message: error.message,
    success: false,
    errors: error.errors,
    // Only show stack trace in development (never expose in production)
    ...(process.env.NODE_ENV === "development" && { stack: error.stack }),
  };

  return res.status(error.statusCode).json(response);
};

export { errorHandler };