import * as taskService from '../services/task.service.js'
import { asyncHandler } from '../utils/asyncHandler.js'

export const getAll = asyncHandler(async (req, res) => {
  const tasks = await taskService.getAllTasks(req.user.id)
  res.json({ success: true, data: tasks })
})

export const create = asyncHandler(async (req, res) => {
  const task = await taskService.createTask(req.user.id, req.body)
  res.status(201).json({ success: true, data: task })
})

export const update = asyncHandler(async (req, res) => {
  const task = await taskService.updateTask(req.user.id, req.params.id, req.body)
  res.json({ success: true, data: task })
})

export const remove = asyncHandler(async (req, res) => {
  await taskService.deleteTask(req.user.id, req.params.id)
  res.json({ success: true, message: 'Task deleted' })
})

export const move = asyncHandler(async (req, res) => {
  const task = await taskService.moveTask(req.user.id, req.params.id, req.body.col)
  res.json({ success: true, data: task })
})
