import { Router } from 'express'
import { requireAuth } from '../middleware/auth.middleware.js'
import { validate } from '../middleware/validate.middleware.js'
import * as ctrl from '../controllers/note.controller.js'
import { createNoteSchema, updateNoteSchema } from '../validators/note.validators.js'

const router = Router()
router.use(requireAuth)

router.get('/', ctrl.getAll)
router.post('/', validate(createNoteSchema), ctrl.create)
router.patch('/:id', validate(updateNoteSchema), ctrl.update)
router.delete('/:id', ctrl.remove)

export default router
