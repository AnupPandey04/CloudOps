import { connectDatabase } from './database.js'
import app from './app.js'

const port = Number(process.env.PORT || 5000)
try {
  await connectDatabase()
  app.listen(port, '127.0.0.1', () => {
    console.log('CloudOps listening on http://127.0.0.1:' + port)
  })
} catch (error) {
  console.error('Could not connect to MongoDB. Check your MongoDB service and MONGODB_URI.', error.name)
  process.exitCode = 1
}
