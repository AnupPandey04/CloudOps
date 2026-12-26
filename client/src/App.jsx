import { useEffect, useState } from 'react'
import { Activity, BookOpen, Boxes, CheckCircle2, Cloud, List, Moon, Plus, RefreshCw, Sun } from 'lucide-react'
import { request } from './api.js'
import { Overview, Services } from './components/Overview.jsx'
import IncidentList from './components/IncidentList.jsx'
import Dialog from './components/Dialog.jsx'

const emptyFilters = { search: '', severity: '', status: '', service: '' }

export default function App() {
  const [incidents, setIncidents] = useState([])
  const [tab, setTab] = useState('Incidents')
  const [filters, setFilters] = useState(emptyFilters)
  const [listKey, setListKey] = useState(0)
  const [dialog, setDialog] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [now, setNow] = useState(Date.now)
  const [dark, setDark] = useState(localStorage.getItem('theme') === 'dark')

  async function load() {
    setLoading(true)
    setError('')
    try {
      setIncidents(await request('GET'))
      setNow(Date.now())
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
    const timer = setInterval(() => setNow(Date.now()), 60000)
    return () => clearInterval(timer)
  }, [])

  useEffect(() => {
    if (!notice) return
    const timer = setTimeout(() => setNotice(''), 3000)
    return () => clearTimeout(timer)
  }, [notice])

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
    localStorage.setItem('theme', dark ? 'dark' : 'light')
  }, [dark])

  // Reset sorting and pagination when opening a new view of the list.
  function showFiltered(next = {}) {
    setTab('Incidents')
    setFilters({ ...emptyFilters, ...next })
    setListKey(key => key + 1)
  }

  function onSuccess(method, saved) {
    const remaining = incidents.filter(item => item._id !== dialog.incident?._id)
    setIncidents(saved ? [saved, ...remaining] : remaining)
    if (method === 'POST') showFiltered()
    setNow(Date.now())
    setDialog(null)
    setNotice({ POST: 'Incident created', PATCH: 'Incident updated', DELETE: 'Incident deleted' }[method])
  }

  const create = () => setDialog({ initialView: 'create' })
  const themeLabel = dark ? 'Switch to light mode' : 'Switch to dark mode'

  return (
    <>
      <header>
        <div className="container top">
          <div className="brand">
            <span className="logo"><Cloud size={39} fill="currentColor" /><Activity size={22} /></span>
            CloudOps
          </div>
          <nav aria-label="Workspace">
            <button aria-current={tab === 'Incidents' ? 'page' : undefined} onClick={() => showFiltered()}>
              <List />Incidents
            </button>
            <button aria-current={tab === 'Services' ? 'page' : undefined} onClick={() => setTab('Services')}>
              <Boxes />Services
            </button>
          </nav>
          <div className="utilities">
            <button onClick={() => setDialog({ initialView: 'guide' })} aria-label="Guide"><BookOpen /><span>Guide</span></button>
            <button className="icon" title={themeLabel} aria-label={themeLabel} onClick={() => setDark(!dark)}>
              {dark ? <Sun /> : <Moon />}
            </button>
          </div>
        </div>
      </header>
      <main className="container">
        <div className="page-heading">
          <h1>{tab}</h1>
          <button className="secondary refresh" aria-label="Refresh" title="Refresh" disabled={loading} onClick={load}>
            <RefreshCw />
          </button>
          <button className="primary" disabled={loading || !!error} onClick={create}><Plus />New incident</button>
        </div>
        {error ? (
          <div className="empty panel" role="alert"><p>{error}</p><button className="secondary" onClick={load}>Retry</button></div>
        ) : loading ? (
          <div className="empty panel" role="status">Loading incidents…</div>
        ) : tab === 'Services' ? (
          <Services incidents={incidents} showFiltered={showFiltered} />
        ) : (
          <>
            <Overview incidents={incidents} now={now} showFiltered={showFiltered} />
            <IncidentList key={listKey} incidents={incidents} now={now} filters={filters}
              setFilters={value => value ? setFilters(value) : showFiltered()}
              onSelect={incident => setDialog({ initialView: 'details', incident })} onCreate={create} />
          </>
        )}
      </main>
      {dialog && <Dialog {...dialog} close={() => setDialog(null)} onSuccess={onSuccess} />}
      {notice && <div className="toast" role="status"><CheckCircle2 size={18} />{notice}</div>}
    </>
  )
}
