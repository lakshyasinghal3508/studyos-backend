// src/utils/ApiError.js
// Standardized error class for Express error handler

export class ApiError extends Error {
  constructor(message, statusCode = 500, details = null) {
    super(message)
    this.name = 'ApiError'
    this.statusCode = statusCode
    this.details = details
  }

  static badRequest(msg, details) { return new ApiError(msg, 400, details) }
  static unauthorized(msg = 'Unauthorized') { return new ApiError(msg, 401) }
  static forbidden(msg = 'Forbidden') { return new ApiError(msg, 403) }
  static notFound(msg = 'Not found') { return new ApiError(msg, 404) }
  static conflict(msg) { return new ApiError(msg, 409) }
  static tooMany(msg = 'Too many requests') { return new ApiError(msg, 429) }
  static internal(msg = 'Internal server error') { return new ApiError(msg, 500) }
}

export default ApiError
