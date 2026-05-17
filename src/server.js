// src/server.js
// Entry point — starts the HTTP server

import dotenv from 'dotenv'
dotenv.config()

import app from './app.js'
import pool from './config/db.js'

const PORT = parseInt(process.env.PORT ?? '4000', 10)

async function start() {
  // Verify DB connectivity before accepting traffic
  try {
    await pool.query('SELECT 1')
    console.log('[server] PostgreSQL connection verified')
  } catch (err) {
    console.error('[server] Cannot connect to PostgreSQL:', err.message)
    console.error('[server] Check DATABASE_URL in .env and ensure PostgreSQL is running')
    process.exit(1)
  }

  const server = app.listen(PORT, () => {
    console.log(`[server] StudyOS API running on http://localhost:${PORT}`)
    console.log(`[server] Environment: ${process.env.NODE_ENV ?? 'development'}`)
  })

  // Graceful shutdown
  const shutdown = async (signal) => {
    console.log(`[server] ${signal} received — shutting down gracefully`)
    server.close(async () => {
      await pool.end()
      console.log('[server] PostgreSQL pool closed')
      process.exit(0)
    })
    // Force exit after 10s
    setTimeout(() => process.exit(1), 10_000)
  }

  process.on('SIGTERM', () => shutdown('SIGTERM'))
  process.on('SIGINT', () => shutdown('SIGINT'))
  process.on('uncaughtException', err => {
    console.error('[server] Uncaught exception:', err)
    process.exit(1)
  })
  process.on('unhandledRejection', (reason) => {
    console.error('[server] Unhandled rejection:', reason)
  })
}

start()
