import { createServerFn } from '@tanstack/react-start'
import { requireSession } from '@/lib/session'
import { sittersForSchool } from '@/server/db/repositories/sitters'
import {
  findCoordinatorById,
  rosterForSchool,
} from '@/server/db/repositories/schools'
import { findUserById } from '@/server/db/repositories/users'

export const coordinatorDashboardFn = createServerFn({ method: 'GET' }).handler(
  async () => {
    const session = await requireSession()
    if (session.role !== 'coordinator' || !session.coordinatorId) {
      throw new Error('Portal de solo lectura institucional')
    }
    const coord = await findCoordinatorById(session.coordinatorId)
    if (!coord) throw new Error('Coordinación no encontrada')
    const [roster, sitters] = await Promise.all([
      rosterForSchool(coord.schoolId.toHexString()),
      sittersForSchool(coord.schoolId.toHexString()),
    ])
    const rows = await Promise.all(
      sitters.map(async (s) => {
        const user = await findUserById(s.userId.toHexString())
        return {
          studentId: s.studentId,
          name: user?.name ?? roster.find((r) => r.studentId === s.studentId)?.fullName,
          hoursCompleted: s.hoursCompleted,
          hoursTarget: s.hoursTarget,
          remaining: s.hoursTarget - s.hoursCompleted,
        }
      }),
    )
    return { schoolId: coord.schoolId.toHexString(), sitters: rows, readOnly: true }
  },
)
