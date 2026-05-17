// src/services/habit.service.js
import { query } from '../config/db.js'
import { ApiError } from '../utils/ApiError.js'

/**
 * Returns habits with last-14-days log for each.
 */
export async function getAllHabits(userId) {
  const habits = await query(
    `SELECT id, name, target, created_at
     FROM habits WHERE user_id=$1 ORDER BY position, created_at`,
    [userId]
  )

  if (habits.rows.length === 0) return []

  // Fetch last 14 days of logs for all habits in one query
  const habitIds = habits.rows.map(h => h.id)
  const logs = await query(
    `SELECT habit_id, TO_CHAR(logged_date, 'YYYY-MM-DD') AS logged_date, done
     FROM habit_logs
     WHERE habit_id = ANY($1::uuid[])
       AND logged_date >= CURRENT_DATE - INTERVAL '13 days'
     ORDER BY logged_date`,
    [habitIds]
  )

  // Build log map: habitId → Map<date, done>
  const logMap = {}
  for (const row of logs.rows) {
    if (!logMap[row.habit_id]) logMap[row.habit_id] = {}
    logMap[row.habit_id][row.logged_date] = row.done
  }

  // Generate last 14 days array
  const dates = Array.from({ length: 14 }, (_, i) => {
    const d = new Date()
    d.setDate(d.getDate() - 13 + i)
    return d.toISOString().slice(0, 10)
  })

  return habits.rows.map(h => {
    const log = dates.map(d => logMap[h.id]?.[d] ? 1 : 0)
    const reversed = [...log].reverse()
    const firstMiss = reversed.findIndex(v => !v)
    const streak = firstMiss === -1 ? log.length : firstMiss
    return { ...h, log, streak }
  })
}

export async function createHabit(userId, { name, target }) {
  const result = await query(
    `INSERT INTO habits (user_id, name, target)
     VALUES ($1,$2,$3)
     RETURNING id, name, target`,
    [userId, name, target]
  )
  return { ...result.rows[0], log: Array(14).fill(0), streak: 0 }
}

export async function deleteHabit(userId, habitId) {
  const result = await query(
    'DELETE FROM habits WHERE id=$1 AND user_id=$2 RETURNING id',
    [habitId, userId]
  )
  if (result.rows.length === 0) throw ApiError.notFound('Habit not found')
}

export async function toggleHabitDay(userId, habitId, { logged_date, done }) {
  // Verify ownership
  const check = await query(
    'SELECT id FROM habits WHERE id=$1 AND user_id=$2',
    [habitId, userId]
  )
  if (check.rows.length === 0) throw ApiError.notFound('Habit not found')

  if (done) {
    await query(
      `INSERT INTO habit_logs (habit_id, user_id, logged_date, done)
       VALUES ($1,$2,$3,TRUE)
       ON CONFLICT (habit_id, logged_date) DO UPDATE SET done=TRUE`,
      [habitId, userId, logged_date]
    )
  } else {
    await query(
      'DELETE FROM habit_logs WHERE habit_id=$1 AND logged_date=$2',
      [habitId, logged_date]
    )
  }

  return { habitId, logged_date, done }
}
