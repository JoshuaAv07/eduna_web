import { DEFAULT_FLAGS, type FeatureFlags } from '@/types/flags'
import { getDb } from '@/server/db/client'
import { flagsCol } from '@/server/db/collections'

export async function getLaunchFlags(): Promise<FeatureFlags> {
  const db = await getDb()
  const doc = await flagsCol(db).findOne({ _id: 'launch' })
  if (!doc) return DEFAULT_FLAGS
  return {
    allowedSitterGenders: doc.allowedSitterGenders ?? DEFAULT_FLAGS.allowedSitterGenders,
    testerSitterEmails: (doc.testerSitterEmails ?? DEFAULT_FLAGS.testerSitterEmails).map((e) =>
      e.toLowerCase(),
    ),
  }
}

export function canBeSitter(user: { gender?: string; email: string }, flags: FeatureFlags) {
  if (flags.testerSitterEmails.includes(user.email.toLowerCase())) return true
  return Boolean(user.gender && flags.allowedSitterGenders.includes(user.gender as never))
}
