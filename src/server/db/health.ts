import { DEFAULT_FLAGS } from '@/types/flags'
import { getDb, getMongoClient } from '@/server/db/client'
import { flagsCol } from '@/server/db/collections'
import { ensureIndexes } from '@/server/db/indexes'
import { seedLaunchData } from '@/server/db/seed'

export async function checkLiveMongo() {
  const started = Date.now()
  const client = await getMongoClient()
  const ping = await client.db('admin').command({ ping: 1 })
  const db = await getDb()
  await ensureIndexes(db)
  await seedLaunchData(db)
  const flags = await flagsCol(db).findOne({ _id: 'launch' })
  return {
    ok: ping.ok === 1,
    latencyMs: Date.now() - started,
    db: db.databaseName,
    flags: flags ?? { _id: 'launch', ...DEFAULT_FLAGS },
  }
}
