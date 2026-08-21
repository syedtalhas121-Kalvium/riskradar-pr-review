// The browser talks only to the backend. No provider key belongs in frontend code.
const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3000'

async function parseResponse(response) {
  const payload = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(payload.message || 'Request failed')
  return payload
}

export async function getDemoSession() {
  const response = await fetch(`${API_BASE}/api/demo-session`)
  return parseResponse(response)
}

export async function analyzeDiff(diff, token) {
  const response = await fetch(`${API_BASE}/api/analyze`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify({ diff })
  })
  return parseResponse(response)
}
