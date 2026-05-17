// src/middleware/auth.middleware.js
// Verifies JWT on protected routes, attaches req.user

import jwt from 'jsonwebtoken'
import { ApiError } from '../utils/ApiError.js'

export function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization
  if (!authHeader?.startsWith('Bearer ')) {
    return next(ApiError.unauthorized('No token provided'))
  }

  const token = authHeader.slice(7)
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    req.user = decoded  // { id, email, name }
    next()
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return next(ApiError.unauthorized('Token expired — please refresh'))
    }
    return next(ApiError.unauthorized('Invalid token'))
  }
}
