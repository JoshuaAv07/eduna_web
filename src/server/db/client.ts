import { MongoClient, type Db } from 'mongodb'
import { mongoEnv, mongoUri } from '@/lib/env'
import { ensureIndexes } from '@/server/db/indexes'

type MongoCache = {
  clientPromise?: Promise<MongoClient>
  indexes?: Promise<void>
}

const globalForMongo = globalThis as typeof globalThis & {
  __edunaMongo?: MongoCache
}

function cache(): MongoCache {
  if (!globalForMongo.__edunaMongo) globalForMongo.__edunaMongo = {}
  return globalForMongo.__edunaMongo
}

export function getMongoClient(): Promise<MongoClient> {
  const store = cache()
  if (!store.clientPromise) {
    const client = new MongoClient(mongoUri(), {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 8_000,
    })
    store.clientPromise = client.connect()
  }
  return store.clientPromise
}

export async function getDb(): Promise<Db> {
  const client = await getMongoClient()
  const { db } = mongoEnv()
  const database = client.db(db)
  const store = cache()
  const pending = store.indexes ?? ensureIndexes(database)
  store.indexes = pending
  try {
    await pending
  } catch {
    store.indexes = undefined
    store.indexes = ensureIndexes(database)
    await store.indexes
  }
  return database
}
