// src/services/ai.service.js
// All Anthropic calls happen SERVER-SIDE only
// Features: retry with exponential backoff, timeout, structured logging

import fetch from 'node-fetch'

const ANTHROPIC_URL = 'https://api.anthropic.com/v1/messages'
const MODEL = process.env.ANTHROPIC_MODEL ?? 'claude-sonnet-4-20250514'
const MAX_RETRIES = 2
const TIMEOUT_MS = 30_000

const AI_SYSTEM_PROMPT = `You are an expert AI study assistant for a student productivity app called StudyOS.
Help students with concept explanations, study plans, exam prep, productivity advice, and career guidance.
Use markdown formatting: headers (##), bold (**text**), bullet lists (-), inline code, and code blocks.
Be encouraging, practical, and concise. Reference specific study techniques when relevant.`

function sleep(ms) { return new Promise(r => setTimeout(r, ms)) }

/**
 * Call Anthropic API with retry + timeout.
 * Never called from the browser.
 */
export async function callAI(messages, system = AI_SYSTEM_PROMPT, maxTokens = 1000) {
  let lastErr

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), TIMEOUT_MS)

    try {
      const res = await fetch(ANTHROPIC_URL, {
        method: 'POST',
        signal: controller.signal,
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': process.env.ANTHROPIC_API_KEY,
          'anthropic-version': '2023-06-01',
        },
        body: JSON.stringify({
          model: MODEL,
          max_tokens: Math.min(maxTokens, 2000),
          system,
          messages: messages.map(m => ({
            role: m.role === 'user' ? 'user' : 'assistant',
            content: String(m.content).slice(0, 8000),
          })),
        }),
      })

      clearTimeout(timeoutId)
      const data = await res.json()

      if (!res.ok) {
        const msg = data?.error?.message ?? `Anthropic error ${res.status}`
        const retryable = res.status >= 500 || res.status === 529
        if (!retryable || attempt === MAX_RETRIES) {
          const err = new Error(msg)
          err.statusCode = res.status
          throw err
        }
        lastErr = new Error(msg)
        await sleep(500 * Math.pow(2, attempt))
        continue
      }

      const text = data?.content?.[0]?.text ?? ''
      const tokens = data?.usage?.output_tokens ?? 0
      return { text, tokensUsed: tokens }
    } catch (err) {
      clearTimeout(timeoutId)
      if (err.name === 'AbortError') {
        throw Object.assign(new Error('AI request timed out'), { statusCode: 504 })
      }
      if (attempt < MAX_RETRIES && !err.statusCode) {
        lastErr = err
        await sleep(500 * Math.pow(2, attempt))
      } else {
        throw err
      }
    }
  }

  throw lastErr ?? new Error('AI service unavailable after retries')
}

/**
 * Summarize note content.
 */
export async function summarizeNote(content) {
  return callAI(
    [{ role: 'user', content: `Summarize this student note with a 2-sentence overview and bullet points:\n\n${content}` }],
    AI_SYSTEM_PROMPT,
    800
  )
}
