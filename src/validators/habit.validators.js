import { z } from 'zod'

export const createHabitSchema = z.object({
  name: z.string().min(1, 'Name required').max(100).trim(),
  target: z.number().int().min(1).max(365).default(14),
})

export const toggleHabitLogSchema = z.object({
  logged_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid date (YYYY-MM-DD)'),
  done: z.boolean().default(true),
})
