// PR diffs are bounded to protect cost and keep the browser experience responsive.
export const MAX_INPUT_LENGTH = 12000

export function validateAIInput(req, res, next) {
  const { diff } = req.body
  const trimmed = typeof diff === 'string' ? diff.trim() : ''

  if (!trimmed) {
    return res.status(400).json({
      error: 'diff_required',
      message: 'Paste a unified pull request diff to continue.'
    })
  }

  if (trimmed.length > MAX_INPUT_LENGTH) {
    return res.status(400).json({
      error: 'diff_too_long',
      message: `Diff must be ${MAX_INPUT_LENGTH.toLocaleString()} characters or fewer.`,
      limit: MAX_INPUT_LENGTH,
      received: trimmed.length
    })
  }

  // This lightweight content check prevents accidental submission of plain prose.
  if (!trimmed.includes('diff --git') && !trimmed.includes('@@')) {
    return res.status(400).json({
      error: 'invalid_diff',
      message: 'That does not look like a unified diff. Include diff --git or @@ hunk markers.'
    })
  }

  req.validatedDiff = trimmed
  next()
}
