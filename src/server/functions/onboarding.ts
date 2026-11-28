import { createServerFn } from '@tanstack/react-start'
import { onboardingSchema } from '@/lib/validators/sitter'
import { requireSession } from '@/lib/session'
import { point } from '@/types/geo'
import { genderAllowed, getLaunchFlags } from '@/server/db/repositories/flags'
import { findRoster, listSchools } from '@/server/db/repositories/schools'
import { upsertSitter } from '@/server/db/repositories/sitters'
import { findUserById, updateUser } from '@/server/db/repositories/users'

export const schoolsFn = createServerFn({ method: 'GET' }).handler(async () => {
  await requireSession()
  const schools = await listSchools()
  return schools.map((s) => ({
    id: s._id.toHexString(),
    name: s.name,
    campus: s.campus,
    city: s.city,
  }))
})

export const onboardSitterFn = createServerFn({ method: 'POST' })
  .validator(onboardingSchema)
  .handler(async ({ data }) => {
    const session = await requireSession()
    const user = await findUserById(session.userId)
    if (!user) throw new Error('Usuario no encontrado')
    if (user.kyc.status !== 'verified') {
      throw new Error('Sube selfie e identificación oficial primero')
    }
    const flags = await getLaunchFlags()
    if (!user.gender || !genderAllowed(user.gender, flags)) {
      throw new Error('El lanzamiento actual solo admite niñeras mujeres')
    }
    const roster = await findRoster(data.schoolId, data.studentId)
    if (!roster) {
      throw new Error('No hay matrícula activa en esa Escuela Normal')
    }
    const sitter = await upsertSitter(session.userId, {
      schoolId: roster.schoolId,
      studentId: roster.studentId,
      enrollmentVerified: true,
      coordinatorId: roster.coordinatorId,
      hourlyRateMxn: data.hourlyRateMxn,
      available: true,
      gender: user.gender,
      location: point(data.lng, data.lat),
    })
    await updateUser(session.userId, { home: point(data.lng, data.lat) })
    return {
      verified: true,
      hoursTarget: sitter?.hoursTarget ?? 480,
      hoursCompleted: sitter?.hoursCompleted ?? 0,
    }
  })
