import { Globe, CreditCard, KeyRound, Database, HardDrive, PanelsTopLeft } from 'lucide-react'

const icons = {
  'API Gateway': Globe, Payments: CreditCard, Authentication: KeyRound,
  Database, 'Cloud Storage': HardDrive, 'Web App': PanelsTopLeft
}

export function Service({ name }) {
  const Icon = icons[name] || Globe
  return <span className="service"><Icon size={16} />{name}</span>
}

export function Status({ value }) {
  return <span className={'status ' + value}><i />{value}</span>
}

export function Severity({ value }) {
  return (
    <span className={'severity ' + value}>
      <span className="bars" aria-hidden="true"><i /><i /><i /><i /></span>
      {value}
    </span>
  )
}

export function Owner({ name }) {
  if (!name) return <span className="muted">Unassigned</span>
  const words = name.split(/\s+/)
  const initials = words[0][0] + (words.length > 1 ? words.at(-1)[0] : '')
  return (
    <span className="owner">
      <span className={'avatar tone' + name.charCodeAt(0) % 5} aria-hidden="true">
        {initials.toUpperCase()}
      </span>
      {name}
    </span>
  )
}
