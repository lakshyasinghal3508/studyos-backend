// src/services/task.service.js
import { query } from '../config/db.js'
import { ApiError } from '../utils/ApiError.js'

export async function getAllTasks(userId) {
  const result = await query(
    `SELECT id, title, subject, priority,
            TO_CHAR(due_date, 'YYYY-MM-DD') AS due_date,
            done, col, position, created_at, updated_at
     FROM tasks
     WHERE user_id=$1
     ORDER BY col, position, created_at`,
    [userId]
  )
  return result.rows
}

export async function createTask(userId, data) {
  const result = await query(
    `INSERT INTO tasks (user_id, title, subject, priority, due_date, done, col)
     VALUES ($1,$2,$3,$4,$5,$6,$7)
     RETURNING id, title, subject, priority,
               TO_CHAR(due_date, 'YYYY-MM-DD') AS due_date,
               done, col, position`,
    [userId, data.title, data.subject, data.priority, data.due_date ?? null, data.col === 'done', data.col]
  )
  return result.rows[0]
}

export async function updateTask(userId, taskId, updates) {
  const task = await getTaskOrThrow(userId, taskId)
  const merged = { ...task, ...updates }

  const result = await query(
    `UPDATE tasks SET
       title=$3, subject=$4, priority=$5, due_date=$6, done=$7, col=$8, position=$9
     WHERE id=$1 AND user_id=$2
     RETURNING id, title, subject, priority,
               TO_CHAR(due_date, 'YYYY-MM-DD') AS due_date,
               done, col, position`,
    [taskId, userId, merged.title, merged.subject, merged.priority,
     merged.due_date ?? null, merged.done, merged.col, merged.position ?? 0]
  )
  return result.rows[0]
}

export async function deleteTask(userId, taskId) {
  const result = await query(
    'DELETE FROM tasks WHERE id=$1 AND user_id=$2 RETURNING id',
    [taskId, userId]
  )
  if (result.rows.length === 0) throw ApiError.notFound('Task not found')
}

export async function moveTask(userId, taskId, col) {
  const result = await query(
    `UPDATE tasks SET col=$3, done=$4
     WHERE id=$1 AND user_id=$2
     RETURNING id, col, done`,
    [taskId, userId, col, col === 'done']
  )
  if (result.rows.length === 0) throw ApiError.notFound('Task not found')
  return result.rows[0]
}

async function getTaskOrThrow(userId, taskId) {
  const result = await query(
    'SELECT * FROM tasks WHERE id=$1 AND user_id=$2',
    [taskId, userId]
  )
  if (result.rows.length === 0) throw ApiError.notFound('Task not found')
  return result.rows[0]
}
