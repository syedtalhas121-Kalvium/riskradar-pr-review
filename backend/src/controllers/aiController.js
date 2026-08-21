// The controller is orchestration-only: prompt construction stays in promptBuilder.js.
import { callAI } from '../services/aiService.js'

export async function aiController(req, res) {
  const result = await callAI(req.validatedDiff, req.user.id)

  if (result?.fallback === true) {
    return res.status(503).json(result)
  }

  return res.status(200).json({
    success: true,
    result,
    meta: {
      feature: 'RiskRadar PR Review',
      analyzedAt: new Date().toISOString()
    }
  })
}
