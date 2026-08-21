import fetch from 'node-fetch'
import { buildPrompt } from '../utils/promptBuilder.js'

export const MODEL = 'openai/gpt-4o-mini'
export const ENDPOINT_NAME = 'riskradar-pr-review'
export const TIMEOUT_MS = 15000

export function validateEnv() {
  if (!process.env.OPENROUTER_API_KEY) {
    throw new Error('OPENROUTER_API_KEY is required. Add it to backend/.env and Render Environment.')
  }
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is required. Add it to backend/.env and Render Environment.')
  }
}

function parseModelContent(content) {
  const cleaned = content.trim().replace(/^```json\s*/i, '').replace(/\s*```$/i, '')
  return JSON.parse(cleaned)
}

export async function callAI(userInput, userId) {
  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), TIMEOUT_MS)

  try {
    const messages = buildPrompt(userInput)
    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': process.env.PUBLIC_APP_URL || 'https://riskradar-pr.onrender.com',
        'X-Title': 'RiskRadar PR Review'
      },
      body: JSON.stringify({
        model: MODEL,
        messages,
        max_tokens: 700,
        temperature: 0.2,
        response_format: { type: 'json_object' }
      }),
      signal: controller.signal
    })

    const data = await response.json()
    if (!response.ok) {
      throw new Error(`OpenRouter ${response.status}: ${data?.error?.message || 'request failed'}`)
    }
    if (!data.choices?.[0]?.message?.content) {
      throw new Error(`OpenRouter returned no model content: ${JSON.stringify(data)}`)
    }

    const usage = data.usage || {}
    console.log('[AI_USAGE]', JSON.stringify({
      timestamp: new Date().toISOString(),
      userId,
      model: MODEL,
      promptTokens: usage.prompt_tokens ?? 0,
      completionTokens: usage.completion_tokens ?? 0,
      totalTokens: usage.total_tokens ?? 0,
      endpoint: ENDPOINT_NAME
    }))

    return parseModelContent(data.choices[0].message.content)
  } catch (error) {
    const event = error.name === 'AbortError' ? '[AI_TIMEOUT]' : '[AI_ERROR]'
    console.error(event, JSON.stringify({
      timestamp: new Date().toISOString(),
      userId,
      endpoint: ENDPOINT_NAME,
      timeoutMs: TIMEOUT_MS,
      error: error.message
    }))
    return {
      success: false,
      fallback: true,
      message: 'Risk analysis is temporarily unavailable. Your diff was not stored; please try again shortly.'
    }
  } finally {
    clearTimeout(timeoutId)
  }
}
