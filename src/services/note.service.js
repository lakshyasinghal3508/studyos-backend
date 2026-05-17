// src/services/note.service.js
import { query } from '../config/db.js'
import { ApiError } from '../utils/ApiError.js'

export async function getAllNotes(userId) {
  const result = await query(
    `SELECT id, title, content, subject, pinned,
            TO_CHAR(updated_at, 'YYYY-MM-DD') AS updated
     FROM notes
     WHERE user_id=$1
     ORDER BY pinned DESC, updated_at DESC`,
    [userId]
  )
  return result.rows
}

export async function createNote(userId, data) {
  const result = await query(
    `INSERT INTO notes (user_id, title, content, subject, pinned)
     VALUES ($1,$2,$3,$4,$5)
     RETURNING id, title, content, subject, pinned,
               TO_CHAR(updated_at, 'YYYY-MM-DD') AS updated`,
    [userId, data.title, data.content, data.subject, data.pinned]
  )
  return result.rows[0]
}

export async function updateNote(userId, noteId, updates) {
  const fields = []
  const values = [noteId, userId]
  let idx = 3

  const allowed = ['title', 'content', 'subject', 'pinned']
  for (const key of allowed) {
    if (key in updates) {
      fields.push(`${key}=$${idx++}`)
      values.push(updates[key])
    }
  }

  if (fields.length === 0) throw ApiError.badRequest('Nothing to update')

  const result = await query(
    `UPDATE notes SET ${fields.join(', ')}
     WHERE id=$1 AND user_id=$2
     RETURNING id, title, content, subject, pinned,
               TO_CHAR(updated_at, 'YYYY-MM-DD') AS updated`,
    values
  )
  if (result.rows.length === 0) throw ApiError.notFound('Note not found')
  return result.rows[0]
}

export async function deleteNote(userId, noteId) {
  const result = await query(
    'DELETE FROM notes WHERE id=$1 AND user_id=$2 RETURNING id',
    [noteId, userId]
  )
  if (result.rows.length === 0) throw ApiError.notFound('Note not found')
}
