// src/controllers/ai.controller.js
// All AI calls happen here — API key never leaves the server

import * as aiService from '../services/ai.service.js'
import { query } from '../config/db.js'
import { asyncHandler } from '../utils/asyncHandler.js'

export const chat = asyncHandler(async (req, res) => {
  const { messages, system } = req.body
  const userId = req.user.id

  const { text, tokensUsed } = await aiService.callAI(messages, system)

  // Persist both the user message and AI response to DB
  const lastUser = messages[messages.length - 1]
  if (lastUser?.role === 'user') {
    await query(
      'INSERT INTO chat_messages (user_id, role, content) VALUES ($1,$2,$3)',
      [userId, 'user', lastUser.content]
    )
  }
  await query(
    'INSERT INTO chat_messages (user_id, role, content, tokens_used) VALUES ($1,$2,$3,$4)',
    [userId, 'assistant', text, tokensUsed]
  )

  res.json({ success: true, data: { text, tokensUsed } })
})

export const summarize = asyncHandler(async (req, res) => {
  const { content } = req.body
  if (!content?.trim()) {
    return res.status(400).json({ success: false, error: 'content is required' })
  }
  const { text } = await aiService.summarizeNote(content)
  res.json({ success: true, data: { text } })
})

export const getChatHistory = asyncHandler(async (req, res) => {
  const result = await query(
    `SELECT id, role, content, tokens_used, created_at
     FROM chat_messages
     WHERE user_id=$1
     ORDER BY created_at ASC
     LIMIT 100`,
    [req.user.id]
  )
  res.json({ success: true, data: result.rows })
})

export const clearChatHistory = asyncHandler(async (req, res) => {
  await query('DELETE FROM chat_messages WHERE user_id=$1', [req.user.id])
  res.json({ success: true, message: 'Chat history cleared' })
})
