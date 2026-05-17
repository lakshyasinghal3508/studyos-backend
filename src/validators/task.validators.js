// src/validators/task.validators.js
import { z } from 'zod'

const SUBJECTS = ['CS', 'Math', 'Chem', 'History', 'Business', 'Physics']
const PRIORITIES = ['high', 'medium', 'low']
const COLS = ['todo', 'inprogress', 'done']

export const createTaskSchema = z.object({
  title: z.string().min(1, 'Title required').max(200).trim(),
  subject: z.enum(SUBJECTS).default('CS'),
  priority: z.enum(PRIORITIES).default('medium'),
  due_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid date format').optional().nullable(),
  col: z.enum(COLS).default('todo'),
})

export const updateTaskSchema = createTaskSchema.partial().extend({
  done: z.boolean().optional(),
  position: z.number().int().min(0).optional(),
})

export const moveTaskSchema = z.object({
  col: z.enum(COLS),
})
