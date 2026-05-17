import fetch from 'node-fetch'

const GEMINI_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent'

const AI_SYSTEM_PROMPT = `You are an expert AI study assistant for StudyOS. Help students with concept explanations, study plans, exam prep, productivity advice. Use markdown formatting. Be encouraging and practical.`

export async function callAI(messages, system = AI_SYSTEM_PROMPT) {
  const apiKey = process.env.GEMINI_API_KEY

  if (!apiKey) {
    throw Object.assign(
      new Error('GEMINI_API_KEY is not configured'),
      { statusCode: 503 }
    )
  }

  const contents = messages.map(m => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: m.content }]
  }))

  const res = await fetch(`${GEMINI_URL}?key=${apiKey}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents,
      systemInstruction: {
        parts: [{ text: system }]
      },
      generationConfig: {
        maxOutputTokens: 1000,
        temperature: 0.7,
      }
    })
  })

  const data = await res.json()

  if (!res.ok) {
    throw Object.assign(
      new Error(data?.error?.message ?? 'Gemini API error'),
      { statusCode: res.status }
    )
  }

  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text ?? ''
  return { text, tokensUsed: 0 }
}

export async function summarizeNote(content) {
  return callAI([{
    role: 'user',
    content: `Summarize this student note concisely with key bullet points:\n\n${content}`
  }])
}