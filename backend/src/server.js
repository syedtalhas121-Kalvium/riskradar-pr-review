import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import jwt from 'jsonwebtoken'
import { validateEnv } from './services/aiService.js'
import aiRouter from './routes/aiRoutes.js'

validateEnv()

const app = express()
const configuredOrigin = process.env.FRONTEND_URL || 'http://localhost:5173'

app.use(cors({ origin: configuredOrigin, credentials: true }))
app.use(express.json({ limit: '200kb' }))

app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok', service: 'riskradar-backend', timestamp: new Date().toISOString() })
})

// The assignment has no account system. This short-lived demo JWT keeps the AI route authenticated
// while avoiding hardcoded credentials in the frontend. A real product would issue this after login.
app.get('/api/demo-session', (req, res) => {
  const token = jwt.sign(
    { userId: 'demo-reviewer', email: 'demo@riskradar.local' },
    process.env.JWT_SECRET,
    { expiresIn: '1h' }
  )
  res.json({ token, expiresIn: 3600 })
})

app.use('/api', aiRouter)

app.use((err, req, res, next) => {
  console.error('[UNHANDLED_ERROR]', JSON.stringify({ path: req.path, error: err.message }))
  res.status(500).json({ error: 'server_error', message: 'An unexpected error occurred.' })
})

const PORT = process.env.PORT || 3000
app.listen(PORT, () => console.log(`RiskRadar backend listening on port ${PORT}`))

