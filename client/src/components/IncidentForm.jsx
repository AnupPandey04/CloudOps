import { useState } from 'react'
import { services, severities, statuses } from '../../../shared/options.js'

export default function IncidentForm({ incident, resolving, onSave, onCancel, busy }) {
  const [status, setStatus] = useState(resolving ? 'Resolved' : incident?.status || 'Investigating')
  const [error, setError] = useState('')

  function submit(event) {
    event.preventDefault()
    const data = Object.fromEntries(new FormData(event.currentTarget))
    if (data.title.trim().length < 3) return setError('Enter a title with at least 3 characters.')
    if (status === 'Resolved' && !data.resolution.trim()) return setError('Describe the fix before resolving.')
    setError('')
    onSave(data)
  }

  return (
    <form onSubmit={submit}>
      <fieldset disabled={busy}>
        <label>Title
          <input name="title" required minLength={3} maxLength={100} defaultValue={incident?.title}
            placeholder="What went wrong?" />
        </label>
        <div className="pair">
          <label>Service
            <select name="service" defaultValue={incident?.service || ''} required>
              <option value="" disabled>Choose a service</option>
              {services.map(item => <option key={item}>{item}</option>)}
            </select>
          </label>
          <label>Severity
            <select name="severity" defaultValue={incident?.severity || 'Medium'}>
              {severities.map(item => <option key={item}>{item}</option>)}
            </select>
          </label>
          <label>Status
            <select name="status" value={status} onChange={e => setStatus(e.target.value)}>
              {statuses.map(item => <option key={item}>{item}</option>)}
            </select>
          </label>
          <label>Owner
            <input name="owner" maxLength={50} placeholder="Unassigned" defaultValue={incident?.owner} />
          </label>
        </div>
        <label>Description (optional)
          <textarea name="description" maxLength={1000} rows={3} defaultValue={incident?.description}
            placeholder="Symptoms, affected users or possible causes" />
        </label>
        {status === 'Resolved' && (
          <label>Resolution note
            <textarea name="resolution" required rows={3} maxLength={1000}
              placeholder="How did you fix it?" defaultValue={incident?.resolution} />
          </label>
        )}
        {error && <p className="error" role="alert">{error}</p>}
        <div className="actions">
          <button type="button" className="secondary" onClick={onCancel}>Cancel</button>
          <button className="primary">{busy ? 'Saving…' : incident ? 'Save changes' : 'Create incident'}</button>
        </div>
      </fieldset>
    </form>
  )
}
