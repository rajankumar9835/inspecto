import dotenv from 'dotenv'
dotenv.config()

import express from 'express'
import cors from 'cors'
import inspectRoute from './routes/inspect.js'

const app = express()

app.use(cors({ origin: 'http://localhost:5173' }))
app.use(express.json({ limit: '10mb' }))
app.use('/api', inspectRoute)

const PORT = process.env.PORT || 5000
app.listen(PORT, () => {
  console.log(`Inspecto backend running on port ${PORT}`)
  console.log(`Gemini key loaded: ${process.env.GEMINI_API_KEY ? 'YES' : 'NO - KEY MISSING'}`)
})