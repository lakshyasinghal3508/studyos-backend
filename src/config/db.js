// src/config/db.js
// PostgreSQL connection pool — shared across all services

import pg from 'pg'
import dotenv from 'dotenv'

dotenv.config()

const { Pool } = pg

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  // TLS for production (Render, Railway, Supabase)
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
  max: 20,              // max pool size
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 5_000,
})

// Verify connection on startup
pool.on('connect', () => {
  if (process.env.NODE_ENV !== 'test') {
    console.log('[DB] PostgreSQL connected')
  }
})

pool.on('error', (err) => {
  console.error('[DB] Unexpected pool error:', err.message)
})

/**
 * Execute a query — returns rows array.
 * @param {string} text SQL string
 * @param {any[]} params Parameterized values
 */
export async function query(text, params = []) {
  const start = Date.now()
  try {
    const result = await pool.query(text, params)
    const ms = Date.now() - start
    if (process.env.NODE_ENV === 'development' && ms > 1000) {
      console.warn(`[DB] Slow query (${ms}ms):`, text.slice(0, 100))
    }
    return result
  } catch (err) {
    console.error('[DB] Query error:', err.message, '\nQuery:', text.slice(0, 200))
    throw err
  }
}

/**
 * Get a client from the pool for transactions.
 */
export async function getClient() {
  const client = await pool.connect()
  const release = client.release.bind(client)

  // Auto-release with timeout (prevent client leaks)
  const timeout = setTimeout(() => {
    console.error('[DB] Client checked out for >5s — possible leak')
    client.release()
  }, 5_000)

  client.release = () => {
    clearTimeout(timeout)
    client.release = release
    return release()
  }

  return client
}

/**
 * Run a function inside a transaction.
 * Automatically commits or rolls back.
 */
export async function withTransaction(fn) {
  const client = await getClient()
  try {
    await client.query('BEGIN')
    const result = await fn(client)
    await client.query('COMMIT')
    return result
  } catch (err) {
    await client.query('ROLLBACK')
    throw err
  } finally {
    client.release()
  }
}

export default pool
