import { Router } from 'express'
import { requireAuth } from '../middleware/auth.middleware.js'
import { validate } from '../middleware/validate.middleware.js'
import * as ctrl from '../controllers/habit.controller.js'
import { createHabitSchema, toggleHabitLogSchema } from '../validators/habit.validators.js'

const router = Router()
router.use(requireAuth)

router.get('/', ctrl.getAll)
router.post('/', validate(createHabitSchema), ctrl.create)
router.delete('/:id', ctrl.remove)
router.post('/:id/toggle', validate(toggleHabitLogSchema), ctrl.toggleDay)

export default router
