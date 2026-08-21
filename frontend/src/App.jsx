import { useState } from 'react'
import { analyzeDiff, getDemoSession } from './api/client.js'
import './styles.css'

const SAMPLE_DIFF = `diff --git a/src/auth/session.js b/src/auth/session.js
index 5312a1d..a7d2f81 100644
--- a/src/auth/session.js
+++ b/src/auth/session.js
@@ -12,6 +12,8 @@ export function createSession(user) {
-  return sign({ userId: user.id }, process.env.SESSION_SECRET)
+  return sign({ userId: user.id, role: user.role }, process.env.SESSION_SECRET)
 }

diff --git a/src/routes/export.js b/src/routes/export.js
new file mode 100644
--- /dev/null
+++ b/src/routes/export.js
@@ -0,0 +1,12 @@
+export async function exportData(req, res) {
+  const rows = await db.orders.findMany({ where: { accountId: req.user.accountId } })
+  res.json(rows)
+}`

function RiskBadge({ level }) {
  return <span className={`risk-badge ${level || 'medium'}`}>{level || 'medium'} risk</span>
}

function App() {
  const [diff, setDiff] = useState('')
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const runReview = async () => {
    setError('')
    setResult(null)
    setLoading(true)
    try {
      const session = await getDemoSession()
      const response = await analyzeDiff(diff, session.token)
      setResult(response.result)
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="shell">
      <header className="topbar">
        <a className="brand" href="/"><span className="brand-mark">R</span> RiskRadar</a>
        <span className="topbar-note">PR risk review for humans in the loop</span>
      </header>

      <section className="hero">
        <div className="eyebrow">AI ENGINEERING • END-TO-END</div>
        <h1>Find the risky part<br /><em>before production does.</em></h1>
        <p className="lede">Paste a unified pull request diff and get a focused review of security, data, reliability, and test-coverage risks in seconds.</p>
      </section>

      <section className="workspace">
        <div className="panel input-panel">
          <div className="panel-heading"><div><span className="step">01</span><h2>Paste your diff</h2></div><button className="text-button" onClick={() => setDiff(SAMPLE_DIFF)}>Use example</button></div>
          <textarea value={diff} onChange={(event) => setDiff(event.target.value)} placeholder="git diff HEAD~1 HEAD" spellCheck="false" />
          <div className="input-footer"><span>{diff.length.toLocaleString()} / 12,000 characters</span><button className="analyze-button" onClick={runReview} disabled={loading || !diff.trim()}>{loading ? 'Reviewing…' : 'Run risk review'} <span>↗</span></button></div>
          <div className="privacy-note"><span>⌁</span> Your diff is sent to the backend for this request and is not stored.</div>
        </div>

        <div className="panel result-panel">
          <div className="panel-heading"><div><span className="step">02</span><h2>Review signal</h2></div>{result && <RiskBadge level={result.riskLevel} />}</div>
          {!result && !error && <div className="empty-state"><div className="empty-icon">✦</div><strong>Your review will appear here</strong><span>RiskRadar looks for concrete evidence, not generic advice.</span></div>}
          {error && <div className="error-state"><strong>Review unavailable</strong><span>{error}</span></div>}
          {result && <div className="result-content">
            <div className="score-row"><div><span className="score-label">RISK SCORE</span><div className="score">{result.riskScore}<small>/100</small></div></div><div className="confidence"><span>MODEL CONFIDENCE</span><strong>{result.confidence}</strong></div></div>
            <p className="summary">{result.summary}</p>
            <div className="section-label">HOTSPOTS <span>{result.hotspots?.length || 0}</span></div>
            <div className="hotspots">{(result.hotspots || []).map((hotspot, index) => <article className="hotspot" key={`${hotspot.file}-${index}`}><div className="hotspot-top"><code>{hotspot.file}</code><RiskBadge level={hotspot.severity} /></div><p>{hotspot.reason}</p><div className="recommendation">Next: {hotspot.recommendation}</div></article>)}</div>
            <div className="section-label">MISSING CHECKS <span>{result.missingChecks?.length || 0}</span></div>
            <ul className="checks">{(result.missingChecks || []).map((check, index) => <li key={index}>{check}</li>)}</ul>
          </div>}
        </div>
      </section>

      <footer><span>RISK RADAR / CHALLENGE #10</span><span>Backend-protected • JWT authenticated • 20 reviews / hour</span></footer>
    </main>
  )
}

export default App
