import mongoose from 'mongoose'
import { connectDatabase } from './database.js'
import Incident from './Incident.js'

// Each row ends with minutes since report, minutes since last update, and an optional fix.
const samples = [
  ['Elevated latency on checkout requests', 'Payments', 'Critical', 'Investigating', 'Maya Singh', 48, 4],
  ['Intermittent gateway timeouts', 'API Gateway', 'High', 'Monitoring', 'Arjun Rao', 141, 16],
  ['Database replica lag', 'Database', 'Medium', 'Investigating', 'Sara Chen', 185, 32],
  ['Login failures after token refresh', 'Authentication', 'High', 'Resolved', 'Dev Patel', 330, 54, 'Restored the previous session timeout and verified sign-in with a refreshed token.'],
  ['Slow file uploads in Asia region', 'Cloud Storage', 'Low', 'Monitoring', 'Maya Singh', 1650, 85],
  ['Dashboard fails to load on mobile', 'Web App', 'Medium', 'Investigating', 'Arjun Rao', 1840, 188],
  ['Payment webhook retries', 'Payments', 'High', 'Investigating', '', 2010, 274],
  ['Session expiry warning is missing', 'Web App', 'Low', 'Resolved', 'Sara Chen', 2600, 1480, 'Restored the warning component and tested idle sessions.'],
  ['Slow query on order history', 'Database', 'Medium', 'Resolved', 'Dev Patel', 3210, 1860, 'Added a compound index and confirmed a faster query plan.'],
  ['Missing API response headers', 'API Gateway', 'Low', 'Resolved', 'Maya Singh', 3330, 2920, 'Corrected the proxy configuration and checked response headers.'],
  ['Image previews unavailable', 'Cloud Storage', 'Medium', 'Resolved', 'Sara Chen', 3490, 3140, 'Restarted thumbnail workers and verified that the backlog cleared.'],
  ['Delayed email verification', 'Authentication', 'Low', 'Resolved', 'Dev Patel', 3610, 3300, 'Replayed delayed messages after the queue recovered.'],
  ['Failed export jobs', 'Cloud Storage', 'Medium', 'Resolved', 'Arjun Rao', 3780, 3400, 'Increased worker memory and tested large exports.'],
  ['Card verification timeouts', 'Payments', 'High', 'Resolved', 'Sara Chen', 4690, 4410, 'Switched to the backup payment processor.'],
  ['Incorrect rate limits', 'API Gateway', 'High', 'Resolved', 'Maya Singh', 5010, 4570, 'Reverted the rate limit policy.'],
  ['High database CPU usage', 'Database', 'High', 'Resolved', 'Arjun Rao', 6020, 4890, 'Rescheduled the reporting job.'],
  ['Password reset link expires early', 'Authentication', 'Medium', 'Resolved', 'Dev Patel', 6330, 5810, 'Corrected the timestamp calculation.'],
  ['Broken redirects on sign-out', 'Web App', 'Low', 'Resolved', 'Sara Chen', 6540, 6070, 'Updated the redirect destination.'],
  ['Delayed object replication', 'Cloud Storage', 'Low', 'Resolved', 'Maya Singh', 7020, 6240, 'Cleared the replication queue and compared object counts.'],
  ['Stale pricing data', 'Web App', 'Medium', 'Resolved', 'Dev Patel', 7630, 7290, 'Cleared the stale cache and verified current prices.'],
  ['Invoice download errors', 'Payments', 'High', 'Resolved', 'Arjun Rao', 7920, 7510, 'Repaired the invoice template and tested a download.'],
  ['Connection pool exhausted', 'Database', 'Critical', 'Resolved', 'Sara Chen', 8810, 8050, 'Fixed a connection leak and checked pool usage.'],
  ['Duplicate API requests', 'API Gateway', 'Medium', 'Resolved', 'Maya Singh', 9040, 8660, 'Disabled overlapping retry policies.'],
  ['Missing sign-in events', 'Authentication', 'Low', 'Resolved', 'Dev Patel', 9250, 8880, 'Restored the event consumer.']
]

function makeSample([title, service, severity, status, owner, age, lastUpdate, resolution = '']) {
  const createdAt = new Date(Date.now() - age * 60000)
  const updatedAt = new Date(Date.now() - lastUpdate * 60000)
  const history = [{ status: 'Investigating', at: createdAt }]
  if (status !== 'Investigating') history.push({ status, at: updatedAt, note: resolution })
  const description = title.startsWith('Elevated')
    ? 'Checkout requests are taking over 4 seconds during peak traffic. Check the payment provider response times and recent releases.'
    : ''
  return { title, service, severity, status, owner, description, resolution, history, createdAt, updatedAt }
}

try {
  await connectDatabase()
  if (await Incident.exists({})) {
    console.log('Skipped sample data. Your incidents collection already contains records.')
  } else {
    const records = samples.map(makeSample)
    await Incident.insertMany(records, { timestamps: false })
    console.log('Added ' + records.length + ' sample incidents.')
  }
} catch (error) {
  console.error('Seed failed. Check your MongoDB connection.', error.name)
  process.exitCode = 1
} finally {
  await mongoose.disconnect()
}
