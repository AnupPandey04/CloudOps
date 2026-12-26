import express from 'express'
import { fileURLToPath } from 'node:url'
import incidents from './incidents.js'

const app = express()
app.disable('x-powered-by')
app.use(express.json({ limit: '32kb' }))
app.use('/api/incidents', incidents)
app.use('/api', (req, res) => res.status(404).json({ message: 'API route not found.' }))
app.use(express.static(fileURLToPath(new URL('../dist/', import.meta.url))))

// Express 5 forwards rejected promises from async routes here.
app.use((error, req, res, next) => {
  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Malformed JSON.' })
  }
  if (error.status === 413) {
    return res.status(413).json({ message: 'Request too large.' })
  }
  if (error.name === 'ValidationError') {
    const message = Object.values(error.errors)[0].message
    return res.status(400).json({ message })
  }
  if (error.name === 'VersionError' || error.code === 11000) {
    return res.status(409).json({ message: 'Data changed. Refresh the list and try again.' })
  }
  console.error('Request failed', error.name)
  res.status(500).json({ message: 'Could not complete the request. Please retry.' })
})

export default app
