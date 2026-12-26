import 'dotenv/config'
import mongoose from 'mongoose'

export function connectDatabase(dbName) {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/cloudops'
  // Tests supply a unique database name, even if the URI specifies a different one.
  return mongoose.connect(uri, { dbName, serverSelectionTimeoutMS: 5000 })
}
