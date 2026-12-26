import { test } from 'node:test'
import assert from 'node:assert/strict'
import { matches, weeklyActivity, timeAgo } from '../client/src/helpers.js'

const sample = {
  _id: 'INC-1234', title: 'Slow checkout', owner: 'Anup Pandey',
  service: 'Payments', severity: 'High', status: 'Monitoring'
}

test('search ignores case and combines with service, severity and status filters', () => {
  for (const term of ['  CHECKout ', '1234', 'ANUP', 'pay']) {
    assert.ok(matches(sample, { search: term, status: 'Open', service: 'Payments', severity: 'High' }))
  }
  assert.equal(matches(sample, { search: '', status: 'Resolved' }), false)
  assert.equal(matches(sample, { search: '', service: 'Database' }), false)
  assert.equal(matches(sample, { search: '', severity: 'Critical' }), false)
  assert.equal(matches({ ...sample, status: 'Resolved' }, { search: '', status: 'Open' }), false)
})

test('weekly activity counts status changes, excludes old reports and ignores note edits', () => {
  const today = new Date(2026, 0, 3, 12)
  const yesterday = new Date(2026, 0, 2, 12)
  const history = [
    { status: 'Resolved', at: yesterday }, { status: 'Resolved', at: yesterday },
    { status: 'Investigating', at: today }, { status: 'Resolved', at: today }
  ]
  const days = weeklyActivity([
    { createdAt: new Date(2025, 11, 27), history },
    { createdAt: today, history: [] }
  ], today)
  assert.equal(days.length, 7)
  assert.equal(days[5].resolved, 1)
  assert.equal(days[6].resolved, 1)
  assert.equal(days[6].reported, 1)
  assert.equal(days.slice(0, 6).every(day => day.reported === 0), true)
})

test('relative time switches between minutes, hours and days', () => {
  assert.equal(timeAgo(0, 500), 'Just now')
  assert.equal(timeAgo(0, 60000), '1m ago')
  assert.equal(timeAgo(0, 3600000), '1h ago')
  assert.equal(timeAgo(0, 86400000), '1d ago')
})
