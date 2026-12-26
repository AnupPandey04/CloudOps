import { useState } from 'react'
import { ArrowDown, ArrowUp, ChevronDown, ChevronLeft, ChevronRight, Search, SearchX, SlidersHorizontal } from 'lucide-react'
import { statuses, services, severities } from '../../../shared/options.js'
import { matches, timeAgo } from '../helpers.js'
import { Owner, Service, Severity, Status } from './Indicators.jsx'

const pageSize = 8

function Filter({ label, options, value, change }) {
  return (
    <div className={'filter' + (value ? ' active' : '')}>
      <select aria-label={label} value={value} onChange={event => change(event.target.value)}>
        <option value="">All {label.toLowerCase()}</option>
        {options.map(option => <option key={option}>{option}</option>)}
      </select>
      <ChevronDown size={15} />
    </div>
  )
}

export default function IncidentList({ incidents, filters, setFilters, onSelect, onCreate, now }) {
  const [showFilters, setShowFilters] = useState(Boolean(filters.status || filters.service))
  const [page, setPage] = useState(1)
  const [newestFirst, setNewestFirst] = useState(true)
  const results = incidents.filter(item => matches(item, filters))
  if (!newestFirst) results.reverse()
  const pages = Math.max(1, Math.ceil(results.length / pageSize))
  const current = Math.min(page, pages)
  const start = (current - 1) * pageSize
  const filtered = Object.values(filters).some(Boolean)

  function changeOrder() {
    setNewestFirst(!newestFirst)
    setPage(1)
  }

  function change(key, value) {
    setFilters({ ...filters, [key]: value })
    setPage(1)
  }

  return (
    <section className="panel list" aria-label="Incident list">
      <div className={showFilters ? 'toolbar expanded' : 'toolbar'}>
        <div className="search">
          <Search size={17} />
          <input type="search" aria-label="Search incidents" placeholder="Search incidents…"
            value={filters.search} onChange={e => change('search', e.target.value)} />
        </div>
        {filtered && <button className="link" onClick={() => setFilters()}>Clear</button>}
        <button className="mobile-toggle secondary" aria-label="Toggle filters"
          aria-expanded={showFilters} onClick={() => setShowFilters(!showFilters)}>
          <SlidersHorizontal />
        </button>
        <Filter label="Services" options={services} value={filters.service} change={value => change('service', value)} />
        <Filter label="Severities" options={severities} value={filters.severity} change={value => change('severity', value)} />
        <Filter label="Statuses" options={['Open', ...statuses]} value={filters.status} change={value => change('status', value)} />
        <button className="mobile-sort secondary" onClick={changeOrder}>
          {newestFirst ? 'Newest first' : 'Oldest first'}
        </button>
      </div>
      {results.length === 0 ? (
        <div className="empty">
          <SearchX size={30} />
          <h2>{filtered ? 'No matching incidents' : 'No incidents yet'}</h2>
          {filtered ? <button className="link" onClick={() => setFilters()}>Clear filters</button>
            : <button className="link" onClick={onCreate}>Report your first incident</button>}
        </div>
      ) : (
        <>
          <table>
            <thead>
              <tr>
                <th>Incident</th><th>Service</th><th>Severity</th><th>Status</th><th>Owner</th>
                <th aria-sort={newestFirst ? 'descending' : 'ascending'}>
                  <button onClick={changeOrder}>
                    Updated {newestFirst ? <ArrowDown size={14} /> : <ArrowUp size={14} />}
                  </button>
                </th>
                <th aria-label="Details" />
              </tr>
            </thead>
            <tbody>
              {results.slice(start, start + pageSize).map(item => (
                <tr key={item._id} onClick={() => onSelect(item)}>
                  <td>
                    <button className="incident-title">{item.title}</button>
                    <small>{item._id}</small>
                  </td>
                  <td><Service name={item.service} /></td>
                  <td><Severity value={item.severity} /></td>
                  <td><Status value={item.status} /></td>
                  <td><Owner name={item.owner} /></td>
                  <td className="muted" title={new Date(item.updatedAt).toLocaleString()}>{timeAgo(item.updatedAt, now)}</td>
                  <td><ChevronRight size={16} /></td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="pager">
            <span aria-live="polite">{start + 1}–{Math.min(start + pageSize, results.length)} of {results.length} incidents</span>
            <button className="icon" aria-label="Previous page" disabled={current === 1} onClick={() => setPage(current - 1)}><ChevronLeft /></button>
            <button className="icon" aria-label="Next page" disabled={current === pages} onClick={() => setPage(current + 1)}><ChevronRight /></button>
          </div>
        </>
      )}
    </section>
  )
}
