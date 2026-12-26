import { ArrowUpRight } from 'lucide-react'
import { severities, services } from '../../../shared/options.js'
import { weeklyActivity } from '../helpers.js'
import { Service } from './Indicators.jsx'

export function Overview({ incidents, now, showFiltered }) {
  const open = incidents.filter(item => item.status !== 'Resolved')
  const days = weeklyActivity(incidents, now)
  const peak = Math.max(2, ...days.map(day => Math.max(day.reported, day.resolved)))
  const scale = Math.ceil(peak / 2) * 2
  return (
    <section className="overview" aria-label="All incident statistics">
      <div className="summary">
        <button className="open-link" onClick={() => showFiltered({ status: 'Open' })}>
          Open incidents <ArrowUpRight size={17} />
        </button>
        <div className="count">{open.length}</div>
        <div className="breakdown">
          {severities.map(level => (
            <button key={level} className={level}
              onClick={() => showFiltered({ severity: level, status: 'Open' })}>
              <i />{open.filter(item => item.severity === level).length} {level}
            </button>
          ))}
        </div>
      </div>
      <div className="panel chart">
        <div className="chart-heading">
          <h2>Last 7 days</h2>
          <span><i className="reported" />Reported</span>
          <span><i className="resolved" />Resolved</span>
        </div>
        <div className="plot">
          {[scale, scale / 2, 0].map(tick => (
            <span className="gridline" key={tick} style={{ bottom: tick / scale * 100 + '%' }}>{tick}</span>
          ))}
          {days.map(({ date, reported, resolved }) => {
            const label = date.toLocaleDateString('en-US', { weekday: 'short' })
            const info = date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
              + ' · ' + reported + ' reported, ' + resolved + ' resolved'
            return (
              <div className="day" key={label} tabIndex={0} role="img" aria-label={info}>
                <div className="reported" style={{ height: reported / scale * 100 + '%' }} />
                <div className="resolved" style={{ height: resolved / scale * 100 + '%' }} />
                <span>{label}</span>
                <span className="tooltip">{info}</span>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

export function Services({ incidents, showFiltered }) {
  return (
    <section className="service-grid">
      {services.map(service => {
        const records = incidents.filter(item => item.service === service)
        const open = records.filter(item => item.status !== 'Resolved')
        const critical = open.filter(item => item.severity === 'Critical')
        return (
          <button className="panel service-card" key={service} onClick={() => showFiltered({ service })}>
            <span><Service name={service} /><ArrowUpRight size={18} /></span>
            <strong>{open.length} open</strong>
            <span className="muted">{critical.length} critical · {records.length} total incidents</span>
          </button>
        )
      })}
    </section>
  )
}
