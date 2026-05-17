// src/middleware/validate.middleware.js
// Validates req.body against a Zod schema
// Attaches parsed data to req.body (with coerced types)

import { ApiError } from '../utils/ApiError.js'

export function validate(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body)
    if (!result.success) {
      const details = result.error.errors.map(e => ({
        field: e.path.join('.'),
        message: e.message,
      }))
      return next(ApiError.badRequest('Validation failed', details))
    }
    req.body = result.data
    next()
  }
}
