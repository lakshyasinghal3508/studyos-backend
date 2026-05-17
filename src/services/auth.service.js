// src/services/auth.service.js
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { v4 as uuidv4 } from 'uuid'
import { query } from '../config/db.js'
import { ApiError } from '../utils/ApiError.js'

const BCRYPT_ROUNDS = parseInt(process.env.BCRYPT_ROUNDS ?? '12', 10)

function signAccess(user) {
  return jwt.sign(
    { id: user.id, email: user.email, name: user.name },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN ?? '7d' }
  )
}

async function createRefreshToken(userId) {
  const token = uuidv4()
  const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30d
  await query(
    'INSERT INTO refresh_tokens (user_id, token, expires_at) VALUES ($1,$2,$3)',
    [userId, token, expiresAt]
  )
  return token
}

export async function register({ name, email, password }) {
  const existing = await query('SELECT id FROM users WHERE email=$1', [email])
  if (existing.rows.length > 0) throw ApiError.conflict('Email already registered')

  const hash = await bcrypt.hash(password, BCRYPT_ROUNDS)
  const result = await query(
    `INSERT INTO users (name, email, password)
     VALUES ($1,$2,$3)
     RETURNING id, name, email, gpa, year, ai_style, accent_color`,
    [name, email, hash]
  )
  const user = result.rows[0]
  const accessToken = signAccess(user)
  const refreshToken = await createRefreshToken(user.id)
  return { user, accessToken, refreshToken }
}

export async function login({ email, password }) {
  const result = await query(
    'SELECT id, name, email, password, gpa, year, ai_style, accent_color FROM users WHERE email=$1',
    [email]
  )
  if (result.rows.length === 0) throw ApiError.unauthorized('Invalid credentials')

  const user = result.rows[0]
  const valid = await bcrypt.compare(password, user.password)
  if (!valid) throw ApiError.unauthorized('Invalid credentials')

  delete user.password
  const accessToken = signAccess(user)
  const refreshToken = await createRefreshToken(user.id)
  return { user, accessToken, refreshToken }
}

export async function refresh(token) {
  const result = await query(
    'SELECT user_id, expires_at FROM refresh_tokens WHERE token=$1',
    [token]
  )
  if (result.rows.length === 0) throw ApiError.unauthorized('Invalid refresh token')

  const { user_id, expires_at } = result.rows[0]
  if (new Date(expires_at) < new Date()) {
    await query('DELETE FROM refresh_tokens WHERE token=$1', [token])
    throw ApiError.unauthorized('Refresh token expired — please log in again')
  }

  const userResult = await query(
    'SELECT id, name, email FROM users WHERE id=$1',
    [user_id]
  )
  if (userResult.rows.length === 0) throw ApiError.unauthorized('User not found')

  const user = userResult.rows[0]
  const accessToken = signAccess(user)
  return { accessToken }
}

export async function logout(token) {
  await query('DELETE FROM refresh_tokens WHERE token=$1', [token])
}

export async function getProfile(userId) {
  const result = await query(
    `SELECT id, name, email, gpa, year, ai_style, accent_color,
            notif_tasks, notif_pomodoro, notif_habits, notif_exams,
            created_at
     FROM users WHERE id=$1`,
    [userId]
  )
  if (result.rows.length === 0) throw ApiError.notFound('User not found')
  return result.rows[0]
}

export async function updateProfile(userId, updates) {
  const allowed = ['name', 'gpa', 'year', 'ai_style', 'accent_color',
                   'notif_tasks', 'notif_pomodoro', 'notif_habits', 'notif_exams']
  const fields = Object.keys(updates).filter(k => allowed.includes(k))
  if (fields.length === 0) throw ApiError.badRequest('No valid fields to update')

  const setClauses = fields.map((k, i) => `${k}=$${i + 2}`).join(', ')
  const values = [userId, ...fields.map(k => updates[k])]

  const result = await query(
    `UPDATE users SET ${setClauses} WHERE id=$1
     RETURNING id, name, email, gpa, year, ai_style, accent_color,
               notif_tasks, notif_pomodoro, notif_habits, notif_exams`,
    values
  )
  return result.rows[0]
}
