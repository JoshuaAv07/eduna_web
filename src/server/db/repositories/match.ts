import type { Gender } from '@/types/user'
import { getDb } from '@/server/db/client'
import { sittersCol } from '@/server/db/collections'
import { getLaunchFlags } from '@/server/db/repositories/flags'

export async function nearSitters(lng: number, lat: number, maxMeters = 15_000) {
  const db = await getDb()
  const flags = await getLaunchFlags()
  return sittersCol(db)
    .find({
      available: true,
      enrollmentVerified: true,
      $or: [
        { gender: { $in: flags.allowedSitterGenders as Gender[] } },
        { testMaleOverride: true },
      ],
      location: {
        $nearSphere: {
          $geometry: { type: 'Point', coordinates: [lng, lat] },
          $maxDistance: maxMeters,
        },
      },
    })
    .limit(20)
    .toArray()
}
