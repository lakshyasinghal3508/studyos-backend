import * as noteService from '../services/note.service.js'
import { asyncHandler } from '../utils/asyncHandler.js'

export const getAll = asyncHandler(async (req, res) => {
  const notes = await noteService.getAllNotes(req.user.id)
  res.json({ success: true, data: notes })
})

export const create = asyncHandler(async (req, res) => {
  const note = await noteService.createNote(req.user.id, req.body)
  res.status(201).json({ success: true, data: note })
})

export const update = asyncHandler(async (req, res) => {
  const note = await noteService.updateNote(req.user.id, req.params.id, req.body)
  res.json({ success: true, data: note })
})

export const remove = asyncHandler(async (req, res) => {
  await noteService.deleteNote(req.user.id, req.params.id)
  res.json({ success: true, message: 'Note deleted' })
})
