import mongoose from 'mongoose'
import { randomBytes } from 'node:crypto'
import { services, severities, statuses } from '../shared/options.js'

const eventSchema = new mongoose.Schema({
  status: { type: String, enum: statuses, required: true },
  note: { type: String, maxlength: 1000, default: '' },
  at: { type: Date, default: Date.now }
}, { _id: false })

const incidentSchema = new mongoose.Schema({
  _id: { type: String, default: () => 'INC-' + randomBytes(4).toString('hex').toUpperCase() },
  title: { type: String, required: true, trim: true, minlength: 3, maxlength: 100 },
  service: { type: String, required: true, enum: services },
  severity: { type: String, required: true, enum: severities },
  status: { type: String, required: true, enum: statuses },
  owner: { type: String, trim: true, maxlength: 50, default: '' },
  description: { type: String, trim: true, maxlength: 1000, default: '' },
  resolution: {
    type: String, trim: true, maxlength: 1000, default: '',
    required: [function () { return this.status === 'Resolved' }, 'Enter a resolution note.']
  },
  history: [eventSchema]
}, { timestamps: true, optimisticConcurrency: true })

export default mongoose.model('Incident', incidentSchema)
