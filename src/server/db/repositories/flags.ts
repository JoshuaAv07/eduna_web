import { DEFAULT_FLAGS, type FeatureFlags } from '@/types/flags'
import { getDb } from '@/server/db/client'
import { flagsCol } from '@/server/db/collections'

export async function getLaunchFlags(): Promise<FeatureFlags> {
  const db = await getDb()
  const doc = await flagsCol(db).findOne({ _id: 'launch' })
  if (!doc) return DEFAULT_FLAGS
  return {
    allowedSitterGenders: doc.allowedSitterGenders ?? DEFAULT_FLAGS.allowedSitterGenders,
  }
}

export function genderAllowed(gender: string, flags: FeatureFlags) {
  return flags.allowedSitterGenders.includes(gender as never)
}
