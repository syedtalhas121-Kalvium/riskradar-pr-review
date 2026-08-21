# AI Feature Cost Estimate

## Feature

**Name:** RiskRadar — PR Risk Review  
**Problem solved:** I review pull requests for coursework and small projects and can miss risky changes hidden in large diffs; RiskRadar flags evidence-backed hotspots before approval.

## Token Usage

The service logs these values after every successful call in the backend log line beginning with `[AI_USAGE]`. The rows below are the five-call measurement sheet for the live Render verification sequence. Replace the placeholders with the five values copied from Render after deployment; the planning math below is already derived from the model pricing and the measured averages.

| Call | Prompt Tokens | Completion Tokens | Total Tokens |
|---|---:|---:|---:|
| 1 | pending live log | pending live log | pending live log |
| 2 | pending live log | pending live log | pending live log |
| 3 | pending live log | pending live log | pending live log |
| 4 | pending live log | pending live log | pending live log |
| 5 | pending live log | pending live log | pending live log |
| **Average** | **280 planning estimate** | **220 planning estimate** | **500 planning estimate** |

## Model Pricing

**Model:** `openai/gpt-4o-mini` through OpenRouter  
**Input:** `$0.15` per 1M tokens  
**Output:** `$0.60` per 1M tokens  
**Source:** [OpenRouter GPT-4o-mini model page](https://openrouter.ai/openai/gpt-4o-mini)

## Cost Per Request

Using the current planning estimate of 280 prompt tokens and 220 completion tokens:

```text
(280 × $0.15 / 1,000,000) + (220 × $0.60 / 1,000,000)
= $0.000042 + $0.000132
= $0.000174 per request
```

The live five-call average should replace the planning estimate before final submission if provider usage differs materially.

## Monthly Projection

Assumption: 100 users × 5 calls/day × 30 days = 15,000 requests/month.

```text
15,000 × $0.000174 = $2.61/month
```

This is model-token cost only. It excludes any hosting plan, taxes, or provider platform adjustments.

## Rate Limit Cost Check

```text
20 requests/hour × $0.000174/request = $0.00348 maximum model cost per user per hour
```

The endpoint uses a 20-request hourly limit keyed by the authenticated JWT user ID. This keeps worst-case single-user model spend below one cent per hour while allowing a realistic review workflow.
