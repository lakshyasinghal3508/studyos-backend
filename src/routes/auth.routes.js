import { Router } from 'express'
import { validate } from '../middleware/validate.middleware.js'
import { requireAuth } from '../middleware/auth.middleware.js'
import * as ctrl from '../controllers/auth.controller.js'
import { registerSchema, loginSchema, refreshSchema } from '../validators/auth.validators.js'

const router = Router()

router.post('/register', validate(registerSchema), ctrl.register)
router.post('/login', validate(loginSchema), ctrl.login)
router.post('/refresh', validate(refreshSchema), ctrl.refreshToken)
router.post('/logout', ctrl.logout)
router.get('/profile', requireAuth, ctrl.getProfile)
router.patch('/profile', requireAuth, ctrl.updateProfile)

export default router
