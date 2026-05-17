import { z } from 'zod'

const SUBJECTS = ['CS', 'Math', 'Chem', 'History', 'Business', 'Physics']

export const createNoteSchema = z.object({
  title: z.string().min(1).max(200).trim().default('Untitled Note'),
  content: z.string().max(50_000).default(''),
  subject: z.enum(SUBJECTS).default('CS'),
  pinned: z.boolean().default(false),
})

export const updateNoteSchema = createNoteSchema.partial()
