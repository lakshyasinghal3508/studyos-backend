// tests/auth.test.js
// Integration tests for auth endpoints (mocks DB)

import request from 'supertest'
import app from '../src/app.js'

// Mock the DB so tests don't need a real Postgres instance
jest.mock('../src/config/db.js', () => ({
  query: jest.fn(),
  default: { query: jest.fn(), end: jest.fn() },
}))

import { query } from '../src/config/db.js'

beforeEach(() => jest.clearAllMocks())

describe('POST /api/auth/register', () => {
  it('returns 400 for invalid email', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Test User', email: 'not-an-email', password: 'Password1' })
    expect(res.status).toBe(400)
    expect(res.body.success).toBe(false)
  })

  it('returns 400 for weak password', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Test', email: 'test@example.com', password: 'weak' })
    expect(res.status).toBe(400)
  })

  it('returns 400 for missing name', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ email: 'test@example.com', password: 'Password1' })
    expect(res.status).toBe(400)
  })
})

describe('POST /api/auth/login', () => {
  it('returns 400 for missing fields', async () => {
    const res = await request(app).post('/api/auth/login').send({})
    expect(res.status).toBe(400)
  })

  it('returns 401 when user not found', async () => {
    query.mockResolvedValueOnce({ rows: [] }) // no user found
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'nobody@example.com', password: 'Password1' })
    expect(res.status).toBe(401)
  })
})

describe('GET /health', () => {
  it('returns ok', async () => {
    const res = await request(app).get('/health')
    expect(res.status).toBe(200)
    expect(res.body.status).toBe('ok')
  })
})

describe('Unknown routes', () => {
  it('returns 404 for unknown endpoints', async () => {
    const res = await request(app).get('/api/unknown')
    expect(res.status).toBe(404)
  })
})
