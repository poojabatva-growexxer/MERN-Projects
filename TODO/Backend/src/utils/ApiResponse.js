// ApiResponse gives every successful response the same consistent shape.
// Usage: res.status(200).json(new ApiResponse(200, data, "Fetched successfully"))

class ApiResponse {
  constructor(statusCode, data, message = "Success") {
    this.statusCode = statusCode;
    this.data = data;
    this.message = message;
    this.success = statusCode < 400; // true for 2xx/3xx, false for 4xx/5xx
  }
}

export { ApiResponse };