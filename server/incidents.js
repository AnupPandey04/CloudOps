import { Router } from 'express'
import Incident from './Incident.js'

const router = Router()
const fields = ['title', 'service', 'severity', 'status', 'owner', 'description', 'resolution']

// Only accept plain text fields. The server owns IDs, dates and the activity log.
function validateBody(req, res, next) {
  const data = req.body
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    return res.status(400).json({ message: 'Send a JSON object.' })
  }
  for (const key of Object.keys(data)) {
    if (!fields.includes(key) || typeof data[key] !== 'string') {
      return res.status(400).json({ message: 'Unexpected field or invalid text value.' })
    }
  }
  next()
}

function applyChanges(incident, data) {
  const previousStatus = incident.status
  const previousNote = incident.resolution
  incident.set(data)
  if (incident.status !== 'Resolved') incident.resolution = ''

  // When a ticket reopens, its old resolution stays in the history.
  if (previousStatus !== incident.status || previousNote !== incident.resolution) {
    incident.history.push({ status: incident.status, note: incident.resolution })
  }
}

router.get('/', async (req, res) => {
  const incidents = await Incident.find().sort({ updatedAt: -1 })
  res.json(incidents)
})

router.post('/', validateBody, async (req, res) => {
  const incident = new Incident()
  applyChanges(incident, req.body)
  await incident.save()
  res.status(201).json(incident)
})

router.param('id', async (req, res, next, id) => {
  const incident = await Incident.findById(id)
  if (!incident) return res.status(404).json({ message: 'Incident not found.' })
  req.incident = incident
  next()
})

router.get('/:id', (req, res) => res.json(req.incident))

router.patch('/:id', validateBody, async (req, res) => {
  if (!Object.keys(req.body).length) {
    return res.status(400).json({ message: 'Provide at least one change.' })
  }
  applyChanges(req.incident, req.body)
  await req.incident.save()
  res.json(req.incident)
})

router.delete('/:id', async (req, res) => {
  await req.incident.deleteOne()
  res.status(204).end()
})

export default router
