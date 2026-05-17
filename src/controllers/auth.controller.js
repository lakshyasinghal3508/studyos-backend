// src/controllers/auth.controller.js
import * as authService from '../services/auth.service.js'
import { asyncHandler } from '../utils/asyncHandler.js'

export const register = asyncHandler(async (req, res) => {
  const result = await authService.register(req.body)
  res.status(201).json({ success: true, data: result })
})

export const login = asyncHandler(async (req, res) => {
  const result = await authService.login(req.body)
  res.json({ success: true, data: result })
})

export const refreshToken = asyncHandler(async (req, res) => {
  const { refreshToken } = req.body
  const result = await authService.refresh(refreshToken)
  res.json({ success: true, data: result })
})

export const logout = asyncHandler(async (req, res) => {
  const { refreshToken } = req.body
  if (refreshToken) await authService.logout(refreshToken)
  res.json({ success: true, message: 'Logged out' })
})

export const getProfile = asyncHandler(async (req, res) => {
  const profile = await authService.getProfile(req.user.id)
  res.json({ success: true, data: profile })
})

export const updateProfile = asyncHandler(async (req, res) => {
  const profile = await authService.updateProfile(req.user.id, req.body)
  res.json({ success: true, data: profile })
})
