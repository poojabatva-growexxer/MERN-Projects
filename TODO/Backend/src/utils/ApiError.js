// ApiError extends the built-in Error class to include HTTP status codes.
// Usage: throw new ApiError(404, "Task not found")

class ApiError extends Error {
  constructor(
    statusCode,
    message = "Something went wrong",
    errors = [],       // Extra validation errors (e.g., from express-validator)
    stack = ""
  ) {
    super(message);

    this.statusCode = statusCode;
    this.message = message;
    this.success = false;  // Always false for errors
    this.errors = errors;
    this.data = null;

    // Capture stack trace for easier debugging
    if (stack) {
      this.stack = stack;
    } else {
      Error.captureStackTrace(this, this.constructor);
    }
  }
}

export { ApiError };