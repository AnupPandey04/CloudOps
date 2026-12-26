import { useEffect, useRef, useState } from 'react'
import { CheckCircle2, Pencil, Trash2, X } from 'lucide-react'
import { request } from '../api.js'
import IncidentForm from './IncidentForm.jsx'
import { Owner, Service, Severity, Status } from './Indicators.jsx'

function Guide() {
  return (
    <div className="guide">
      <h3>Report an incident</h3>
      <p>Select New incident, name the problem and choose the affected service. Use Critical for an outage and Low for a minor issue.</p>
      <h3>Find open work</h3>
      <p>Select a severity in the blue panel or filter the list. Search matches titles, IDs, owners and services. Both overview panels always cover all incidents.</p>
      <h3>Track recovery</h3>
      <p>Open a row and select Edit. Choose Monitoring while you check a fix. Resolve requires a note. To reopen, edit the status back to Investigating.</p>
      <h3>Read the chart</h3>
      <p>Reported counts new incidents. Resolved counts each move into Resolved, including repeat fixes after reopening. Deleting an incident removes its history from the chart.</p>
      <p>Changes are shared in one workspace. Use Refresh to load updates from other windows.</p>
    </div>
  )
}

function Details({ incident, change }) {
  return (
    <>
      <div className="ticket-meta">{incident._id} <Status value={incident.status} /></div>
      <h3 className="detail-title">{incident.title}</h3>
      <dl>
        <div><dt>Service</dt><dd><Service name={incident.service} /></dd></div>
        <div><dt>Severity</dt><dd><Severity value={incident.severity} /></dd></div>
        <div><dt>Owner</dt><dd><Owner name={incident.owner} /></dd></div>
      </dl>
      {incident.description && <p className="note">{incident.description}</p>}
      <h3>Activity</h3>
      <ol className="history">
        {[...incident.history].reverse().map((event, index) => (
          <li key={index}>
            <strong>{event.status}</strong>
            <small>{new Date(event.at).toLocaleString()}</small>
            {event.note && <p className="note">{event.note}</p>}
          </li>
        ))}
      </ol>
      <div className="actions">
        <button className="remove" onClick={() => change('delete')}><Trash2 />Delete</button>
        <button className="secondary" onClick={() => change('edit')}><Pencil />Edit</button>
        {incident.status !== 'Resolved' &&
          <button className="primary" onClick={() => change('resolve')}><CheckCircle2 />Resolve</button>}
      </div>
    </>
  )
}

const titles = {
  details: 'Incident details', create: 'New incident', edit: 'Edit incident',
  resolve: 'Resolve incident', delete: 'Delete incident?', guide: 'CloudOps guide'
}

export default function Dialog({ initialView, incident, close, onSuccess }) {
  const dialog = useRef(null)
  const [view, setView] = useState(initialView)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const element = dialog.current
    element.showModal()
    return () => element.close()
  }, [])

  function change(next) {
    setError('')
    setView(next)
    dialog.current.scrollTop = 0
  }

  async function save(data) {
    const method = view === 'delete' ? 'DELETE' : incident ? 'PATCH' : 'POST'
    setBusy(true)
    setError('')
    try {
      const saved = await request(method, incident?._id, data)
      onSuccess(method, saved)
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  return (
    <dialog ref={dialog} aria-labelledby="dialog-title"
      onCancel={e => { e.preventDefault(); if (!busy) close() }}>
      <div className="dialog-top">
        <h2 id="dialog-title">{titles[view]}</h2>
        <button className="icon" aria-label="Close" disabled={busy} onClick={close}><X /></button>
      </div>
      {view === 'guide' && <Guide />}
      {view === 'details' && <Details incident={incident} change={change} />}
      {view === 'delete' && (
        <>
          <p>Delete “{incident.title}” and its entire activity history? This cannot be undone.</p>
          <div className="actions">
            <button className="secondary" disabled={busy} onClick={() => change('details')}>Cancel</button>
            <button className="danger" disabled={busy} onClick={() => save()}>Delete incident</button>
          </div>
        </>
      )}
      {['create', 'edit', 'resolve'].includes(view) && (
        <IncidentForm incident={incident} resolving={view === 'resolve'} busy={busy}
          onSave={save} onCancel={incident ? () => change('details') : close} />
      )}
      {error && <p role="alert" className="error">{error}</p>}
    </dialog>
  )
}
