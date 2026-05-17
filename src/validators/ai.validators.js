import { z } from 'zod'

const messageSchema = z.object({
  role: z.enum(['user', 'assistant']),
  content: z.string().min(1).max(8000).trim(),
})

export const chatSchema = z.object({
  messages: z.array(messageSchema).min(1).max(50),
  system: z.string().max(2000).optional(),
})
