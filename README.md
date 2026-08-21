# RiskRadar — PR Risk Review

## What Problem This Solves

**I personally review pull requests for coursework and small projects and can miss the one risky change hidden inside an otherwise ordinary diff. RiskRadar solves this by reviewing a unified diff and surfacing concrete security, data, reliability, performance, and test-coverage hotspots before I approve it.**

This is intentionally narrower than a generic chatbot: the input is a unified pull request diff, and the output is a structured review signal that helps a human decide what to inspect next.

## Live URLs

The Render Blueprint in [`render.yaml`](./render.yaml) creates both services. Replace these placeholders after deployment:

- Backend health: `https://riskradar-api.onrender.com/health`
- Protected AI endpoint: `POST https://riskradar-api.onrender.com/api/analyze`
- Frontend: `https://riskradar-ui.onrender.com`

The backend health endpoint returns HTTP 200 without calling the model. The frontend obtains a short-lived demo JWT from `/api/demo-session`, then calls the protected AI endpoint with that token.

## Model Used and Why

**Model:** `openai/gpt-4o-mini` through OpenRouter.

**Reason:** GPT-4o-mini is a fast, low-cost model that is strong enough for evidence-based code review and supports reliable structured JSON when the prompt specifies a strict schema. The current published reference price is `$0.15 / 1M` input tokens and `$0.60 / 1M` output tokens ([OpenRouter model page](https://openrouter.ai/openai/gpt-4o-mini)).

## Input and Output Contract

The exact request body is `{ "diff": "<unified diff string>" }`. The backend rejects empty input, non-diff prose, and diffs longer than 12,000 characters with HTTP 400 before making an LLM call.

A successful response has this shape:

```json
{
  "success": true,
  "result": {
    "riskScore": 0,
    "riskLevel": "low | medium | high",
    "summary": "one concise paragraph",
    "hotspots": [
      {
        "file": "path/to/file.js",
        "severity": "low | medium | high",
        "reason": "specific evidence",
        "recommendation": "one actionable next step"
      }
    ],
    "missingChecks": ["test or verification"],
    "confidence": "high | medium | low"
  }
}
```

## Where the API Call Lives

The provider call lives in `backend/src/services/aiService.js` in the `callAI()` function. That function owns the OpenRouter request, `AbortController` timeout, response validation, JSON parsing, usage logging, and fallback response.

All prompt logic lives in `backend/src/utils/promptBuilder.js` in `buildPrompt()`. The route and controller do not construct a `messages` array or duplicate the system instruction.

## Rate Limit

The protected endpoint allows **20 requests per authenticated user per hour**. The limiter is in `backend/src/middleware/aiRateLimit.js`, runs after JWT authentication, and uses `req.user.id` as its key rather than the client IP address. At the planning cost of roughly `$0.000174` per request, the maximum model spend is approximately `$0.00348` per user per hour. A rate-limit response is HTTP 429 and includes `retryAfter: 3600`.

## Security and Reliability Constraints

The OpenRouter credential is read only from `backend/.env` or Render environment variables. It is never exposed to the frontend. The repository contains only `backend/.env.example`; actual `.env` files are ignored.

Every successful model response produces an `[AI_USAGE]` JSON log with timestamp, user ID, model, prompt tokens, completion tokens, total tokens, and endpoint. Every model request is bounded by a 15-second abort timeout. Provider errors, malformed JSON, and timeouts return HTTP 503 with a user-safe fallback object instead of crashing the server.

## Running Locally

```bash
cd backend
npm ci
cp .env.example .env
# Add OPENROUTER_API_KEY and a private JWT_SECRET to backend/.env
npm start
```

In another terminal:

```bash
cd frontend
npm ci
cp .env.example .env
npm run dev
```

For a direct API smoke test, obtain a temporary demo token and use the returned token in the protected request:

```bash
TOKEN=$(curl -s http://localhost:3000/api/demo-session | node -e "let s='';process.stdin.on('data',d=>s+=d).on('end',()=>console.log(JSON.parse(s).token))")
curl -s http://localhost:3000/api/analyze \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"diff":"diff --git a/src/auth.js b/src/auth.js\n@@ -1,2 +1,2 @@\n-export function isAdmin(user) { return user.role === \"admin\" }\n+export function isAdmin(user) { return true }"}'
```

## Deployment

Import the repository into Render using the included Blueprint. Set `OPENROUTER_API_KEY` when prompted; Render generates `JWT_SECRET` automatically. After deployment, confirm `/health`, load the frontend, submit the example diff, and verify `[AI_USAGE]` in the backend service logs. Set the generated frontend URL in the backend `FRONTEND_URL` environment variable if your Render Blueprint UI does not resolve the service reference automatically.

## Project Structure

```text
backend/
  src/server.js
  src/routes/aiRoutes.js
  src/controllers/aiController.js
  src/services/aiService.js
  src/utils/promptBuilder.js
  src/middleware/authMiddleware.js
  src/middleware/aiRateLimit.js
  src/middleware/validateInput.js
frontend/
  src/App.jsx
  src/api/client.js
  src/styles.css
COST_ESTIMATE.md
render.yaml
```

## References

[1]: https://openrouter.ai/openai/gpt-4o-mini "OpenRouter GPT-4o-mini model page"
