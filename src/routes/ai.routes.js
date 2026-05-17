import { Router } from 'express'
import rateLimit from 'express-rate-limit'
import { requireAuth } from '../middleware/auth.middleware.js'
import { validate } from '../middleware/validate.middleware.js'
import * as ctrl from '../controllers/ai.controller.js'
import { chatSchema } from '../validators/ai.validators.js'

const aiLimiter = rateLimit({
  windowMs: 60_000,
  max: parseInt(process.env.AI_RATE_LIMIT_MAX ?? '20', 10),
  message: { success: false, error: 'Too many AI requests. Please wait a moment.' },
  standardHeaders: true,
  legacyHeaders: false,
})

const router = Router()
router.use(requireAuth)

router.post('/chat', aiLimiter, validate(chatSchema), ctrl.chat)
router.post('/summarize', aiLimiter, ctrl.summarize)
router.get('/history', ctrl.getChatHistory)
router.delete('/history', ctrl.clearChatHistory)

export default router
