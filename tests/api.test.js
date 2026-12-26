import { test, before, after } from 'node:test'
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { once } from 'node:events'
import mongoose from 'mongoose'
import app from '../server/app.js'
import { connectDatabase } from '../server/database.js'
import Incident from '../server/Incident.js'

const testDb = 'cloudops_test_' + randomUUID().replaceAll('-', '')
const sample = {
  title: '  Checkout is slow  ', service: 'Payments',
  severity: 'High', status: 'Investigating'
}
let server
let url

before(async () => {
  await connectDatabase(testDb)
  assert.equal(mongoose.connection.name, testDb)
  server = app.listen(0, '127.0.0.1')
  await once(server, 'listening')
  url = 'http://127.0.0.1:' + server.address().port + '/api/incidents'
})

after(async () => {
  if (server) server.close()
  if (mongoose.connection.readyState === 1 && mongoose.connection.name === testDb) {
    await mongoose.connection.dropDatabase()
  }
  await mongoose.disconnect()
})

async function request(method, path, body, expected) {
  const res = await fetch(url + path, {
    method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body)
  })
  const data = res.status === 204 ? null : await res.json()
  assert.equal(res.status, expected, JSON.stringify(data))
  if (expected >= 400) assert.ok(data.message)
  return data
}

test('list is initially empty', async () => {
  assert.deepEqual(await request('GET', '', undefined, 200), [])
})

test('create, read, update and delete persist in MongoDB', async () => {
  const saved = await request('POST', '', sample, 201)
  const path = '/' + saved._id
  assert.equal(saved.title, 'Checkout is slow')
  assert.equal(saved.history.length, 1)
  assert.equal((await request('GET', path, undefined, 200)).service, 'Payments')
  await request('PATCH', path, { owner: 'Sam', severity: 'Critical' }, 200)
  const record = await Incident.findById(saved._id)
  assert.equal(record.owner, 'Sam')
  assert.equal(record.severity, 'Critical')
  assert.equal(record.history.length, 1)
  await request('DELETE', path, undefined, 204)
  assert.equal(await Incident.findById(saved._id), null)
  await request('GET', path, undefined, 404)
})

test('resolution needs a note and reopening preserves the old fix in history', async () => {
  const saved = await request('POST', '', sample, 201)
  const path = '/' + saved._id
  await request('PATCH', path, { status: 'Monitoring' }, 200)
  await request('PATCH', path, { status: 'Resolved', resolution: '   ' }, 400)
  assert.equal((await Incident.findById(saved._id)).status, 'Monitoring')
  await request('PATCH', path, { status: 'Resolved', resolution: 'Fixed retries' }, 200)
  const reopened = await request('PATCH', path, { status: 'Investigating' }, 200)
  assert.equal(reopened.resolution, '')
  assert.equal(reopened.history[2].note, 'Fixed retries')
  assert.equal(reopened.history.length, 4)
})

test('invalid input never creates a document', async () => {
  const count = await Incident.countDocuments()
  for (const bad of [
    { title: ' ' }, { title: 'x'.repeat(101) }, { owner: 42 }, { severity: 'Severe' },
    { service: '' }, { status: 'Done' }, { status: 'Resolved' },
    { history: [] }, { _id: 'overwritten' }, { description: 'x'.repeat(1001) }
  ]) {
    await request('POST', '', { ...sample, ...bad }, 400)
  }
  assert.equal(await Incident.countDocuments(), count)
})

test('missing records, empty edits and malformed JSON return useful errors', async () => {
  await request('DELETE', '/missing', undefined, 404)
  await request('PATCH', '/missing', { owner: 'Sam' }, 404)
  const saved = await request('POST', '', sample, 201)
  await request('PATCH', '/' + saved._id, {}, 400)
  const response = await fetch(url, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{'
  })
  assert.equal(response.status, 400)
  assert.equal((await response.json()).message, 'Malformed JSON.')
})
