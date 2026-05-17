import { Router } from 'express'
import { requireAuth } from '../middleware/auth.middleware.js'
import { validate } from '../middleware/validate.middleware.js'
import * as ctrl from '../controllers/task.controller.js'
import { createTaskSchema, updateTaskSchema, moveTaskSchema } from '../validators/task.validators.js'

const router = Router()
router.use(requireAuth)

router.get('/', ctrl.getAll)
router.post('/', validate(createTaskSchema), ctrl.create)
router.patch('/:id', validate(updateTaskSchema), ctrl.update)
router.delete('/:id', ctrl.remove)
router.patch('/:id/move', validate(moveTaskSchema), ctrl.move)

export default router
