export function timeAgo(date, now) {
  const minutes = Math.floor((now - new Date(date)) / 60000)
  if (minutes < 1) return 'Just now'
  if (minutes < 60) return minutes + 'm ago'
  if (minutes < 1440) return Math.floor(minutes / 60) + 'h ago'
  return Math.floor(minutes / 1440) + 'd ago'
}

export function matches(incident, filters) {
  const { service, severity, status, search } = filters
  if (service && incident.service !== service) return false
  if (severity && incident.severity !== severity) return false
  if (status === 'Open' && incident.status === 'Resolved') return false
  if (status && status !== 'Open' && incident.status !== status) return false

  const text = [incident.title, incident._id, incident.service, incident.owner].join(' ')
  return text.toLowerCase().includes(search.trim().toLowerCase())
}

// Use local calendar days. A note correction is not another resolution.
export function weeklyActivity(incidents, now) {
  const days = []
  for (let offset = 6; offset >= 0; offset--) {
    const date = new Date(now)
    date.setDate(date.getDate() - offset)
    days.push({ date, reported: 0, resolved: 0 })
  }
  function count(timestamp, field) {
    const key = new Date(timestamp).toDateString()
    const day = days.find(item => item.date.toDateString() === key)
    if (day) day[field]++
  }
  for (const incident of incidents) {
    count(incident.createdAt, 'reported')
    let lastStatus = ''
    for (const event of incident.history) {
      if (event.status === 'Resolved' && lastStatus !== 'Resolved') count(event.at, 'resolved')
      lastStatus = event.status
    }
  }
  return days
}
