import { createServerFn } from '@tanstack/react-start'
import { searchSchema } from '@/lib/validators/booking'
import { requireSession } from '@/lib/session'
import { nearSitters } from '@/server/db/repositories/match'
import { findUserById } from '@/server/db/repositories/users'

export const searchSittersFn = createServerFn({ method: 'POST' })
  .validator(searchSchema)
  .handler(async ({ data }) => {
    const session = await requireSession()
    const parent = await findUserById(session.userId)
    if (!parent || parent.kyc.status !== 'verified') {
      throw new Error('Verifica tu identidad para buscar niñeras')
    }
    const sitters = await nearSitters(data.lng, data.lat)
    return sitters.map((s) => ({
      id: s._id.toHexString(),
      userId: s.userId.toHexString(),
      rate: s.hourlyRateMxn,
      hoursCompleted: s.hoursCompleted,
      hoursTarget: s.hoursTarget,
    }))
  })
