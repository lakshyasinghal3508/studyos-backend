// src/config/seed.js
// Seeds a demo user with sample tasks, habits, notes
// Run: node src/config/seed.js

import bcrypt from 'bcryptjs'
import { query } from './db.js'
import dotenv from 'dotenv'

dotenv.config()

async function seed() {
  console.log('[seed] Seeding database…')
  try {
    // Demo user
    const hash = await bcrypt.hash('demo1234', 12)
    const userRes = await query(
      `INSERT INTO users (email, name, password, gpa, year)
       VALUES ($1,$2,$3,$4,$5)
       ON CONFLICT (email) DO UPDATE SET name = EXCLUDED.name
       RETURNING id`,
      ['demo@studyos.app', 'Alex Kumar', hash, '3.8', 'Junior']
    )
    const userId = userRes.rows[0].id
    console.log(`[seed] User: ${userId}`)

    // Tasks
    const tasks = [
      ['Complete Algorithms Assignment', 'CS', 'high', '2026-05-20', false, 'todo'],
      ['Read Chapter 7 — Organic Chemistry', 'Chem', 'medium', '2026-05-18', false, 'inprogress'],
      ['Prepare presentation slides', 'Business', 'high', '2026-05-19', false, 'inprogress'],
      ['Calculus problem set', 'Math', 'low', '2026-05-22', true, 'done'],
      ['Physics lab report', 'Physics', 'medium', '2026-05-21', false, 'todo'],
      ['History essay draft', 'History', 'low', '2026-05-25', true, 'done'],
    ]
    for (const [title, subject, priority, due_date, done, col] of tasks) {
      await query(
        `INSERT INTO tasks (user_id, title, subject, priority, due_date, done, col)
         VALUES ($1,$2,$3,$4,$5,$6,$7)
         ON CONFLICT DO NOTHING`,
        [userId, title, subject, priority, due_date, done, col]
      )
    }

    // Habits
    const habits = ['Morning study session', 'Review flashcards', 'Read for 30 mins', 'Exercise', 'No social media 9–5']
    for (const name of habits) {
      await query(
        `INSERT INTO habits (user_id, name) VALUES ($1,$2) ON CONFLICT DO NOTHING`,
        [userId, name]
      )
    }

    // Notes
    const notes = [
      ['Algorithms — Big-O Summary', '## Complexity Cheatsheet\n\n**O(1)** - Constant\n**O(log n)** - Binary search\n**O(n)** - Linear scan', 'CS', true],
      ['Organic Chemistry — Reactions', "## Substitution\n- **SN1**: first-order\n- **SN2**: second-order\n\n## Elimination\n- Zaitsev's rule", 'Chem', false],
      ['Calculus — Integration Methods', '## Methods\n1. u-substitution\n2. Integration by parts\n3. Partial fractions', 'Math', true],
    ]
    for (const [title, content, subject, pinned] of notes) {
      await query(
        `INSERT INTO notes (user_id, title, content, subject, pinned) VALUES ($1,$2,$3,$4,$5) ON CONFLICT DO NOTHING`,
        [userId, title, content, subject, pinned]
      )
    }

    console.log('[seed] ✓ Demo data seeded')
    console.log('[seed]   Email: demo@studyos.app  |  Password: demo1234')
    process.exit(0)
  } catch (err) {
    console.error('[seed] ✗ Seed failed:', err.message)
    process.exit(1)
  }
}

seed()
