import * as habitService from '../services/habit.service.js'
import { asyncHandler } from '../utils/asyncHandler.js'

export const getAll = asyncHandler(async (req, res) => {
  const habits = await habitService.getAllHabits(req.user.id)
  res.json({ success: true, data: habits })
})

export const create = asyncHandler(async (req, res) => {
  const habit = await habitService.createHabit(req.user.id, req.body)
  res.status(201).json({ success: true, data: habit })
})

export const remove = asyncHandler(async (req, res) => {
  await habitService.deleteHabit(req.user.id, req.params.id)
  res.json({ success: true, message: 'Habit deleted' })
})

export const toggleDay = asyncHandler(async (req, res) => {
  const result = await habitService.toggleHabitDay(req.user.id, req.params.id, req.body)
  res.json({ success: true, data: result })
})
