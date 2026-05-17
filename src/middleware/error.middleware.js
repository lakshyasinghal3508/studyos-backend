// src/middleware/error.middleware.js
// Global Express error handler — must be last middleware

import { ApiError } from '../utils/ApiError.js'

export function errorHandler(err, req, res, next) {
  // Log unexpected errors
  if (!err.statusCode || err.statusCode >= 500) {
    console.error('[ERROR]', req.method, req.url, err.stack ?? err.message)
  }

  // Postgres unique violation
  if (err.code === '23505') {
    return res.status(409).json({
      success: false,
      error: 'A record with this value already exists.',
    })
  }

  // Postgres foreign key violation
  if (err.code === '23503') {
    return res.status(400).json({
      success: false,
      error: 'Referenced record does not exist.',
    })
  }

  // JWT errors (catch-all)
  if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    return res.status(401).json({ success: false, error: 'Invalid or expired token.' })
  }

  const statusCode = err.statusCode ?? 500
  const message = err.message ?? 'Internal server error'

  res.status(statusCode).json({
    success: false,
    error: message,
    ...(err.details ? { details: err.details } : {}),
    ...(process.env.NODE_ENV === 'development' ? { stack: err.stack } : {}),
  })
}

export function notFound(req, res) {
  res.status(404).json({ success: false, error: `Route ${req.method} ${req.url} not found` })
}
