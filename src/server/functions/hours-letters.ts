import { createServerFn } from '@tanstack/react-start'
import { displayAvatarUrl } from '@/lib/storage'
import { generateLetterSchema, letterIdSchema } from '@/lib/validators/hours-letter'
import { requireSession } from '@/lib/session'
import {
  claimHoursLetter,
  findHoursLetter,
  insertHoursLetter,
  letterPlace,
  lettersForParent,
  lettersForSitterUser,
  toPublicLetter,
  workWithSitter,
} from '@/server/db/repositories/hours-letters'
import { bookingsFor } from '@/server/db/repositories/bookings'
import { claimedSittingsForParent } from '@/server/db/repositories/sittings'
import { findSchoolById } from '@/server/db/repositories/schools'
import { findSitterById, findSitterByUser } from '@/server/db/repositories/sitters'
import { findUserById } from '@/server/db/repositories/users'

export const parentLetterDeskFn = createServerFn({ method: 'GET' }).handler(async () => {
  const session = await requireSession()
  const sittings = await claimedSittingsForParent(session.userId)
  const bookings = await bookingsFor(session.userId, 'parent')
  const ids = [
    ...new Set([
      ...sittings.map((s) => s.claimedBySitterId!.toHexString()),
      ...bookings.filter((b) => b.status !== 'cancelled').map((b) => b.sitterId.toHexString()),
    ]),
  ]
  const sitters = []
  for (const sitterId of ids) {
    const sitter = await findSitterById(sitterId)
    const user = sitter ? await findUserById(sitter.userId.toHexString()) : null
    const work = await workWithSitter(session.userId, sitterId)
    sitters.push({
      sitterId,
      name: user?.name ?? 'Sitter',
      hours: work.hours,
    })
  }
  const letters = (await lettersForParent(session.userId)).map(toPublicLetter)
  return { sitters, letters }
})

export const generateLetterFn = createServerFn({ method: 'POST' })
  .validator(generateLetterSchema)
  .handler(async ({ data }) => {
    const session = await requireSession()
    const parent = await findUserById(session.userId)
    const sitter = await findSitterById(data.sitterId)
    if (!parent || !sitter) throw new Error('No se encontró a la sitter')
    const work = await workWithSitter(session.userId, data.sitterId)
    if (work.hours < 1) throw new Error('Aún no hay horas cumplidas con esta sitter')
    const sitterUser = await findUserById(sitter.userId.toHexString())
    const school = await findSchoolById(sitter.schoolId)
    const letter = await insertHoursLetter({
      parentId: parent._id,
      sitterId: sitter._id,
      sitterUserId: sitter.userId,
      parentName: parent.name,
      sitterName: sitterUser?.name ?? 'Sitter',
      studentId: sitter.studentId,
      schoolName: school?.name ?? 'Escuela Normal',
      hours: work.hours,
      workDates: work.workDates,
      place: letterPlace(),
      issuedAt: new Date(),
      status: 'issued',
      parentSignatureUrl: parent.signaturePublicUrl,
      sitterSignatureUrl: sitterUser?.signaturePublicUrl,
    })
    return toPublicLetter(letter)
  })

export const sitterLettersFn = createServerFn({ method: 'GET' }).handler(async () => {
  const session = await requireSession()
  const sitter = await findSitterByUser(session.userId)
  if (!sitter) return []
  return (await lettersForSitterUser(session.userId)).map(toPublicLetter)
})

export const claimLetterFn = createServerFn({ method: 'POST' })
  .validator(letterIdSchema)
  .handler(async ({ data }) => {
    const session = await requireSession()
    const letter = await claimHoursLetter(data.letterId, session.userId)
    if (!letter) throw new Error('No hay una carta pendiente para reclamar')
    return toPublicLetter(letter)
  })

export const letterFn = createServerFn({ method: 'GET' })
  .validator(letterIdSchema)
  .handler(async ({ data }) => {
    const session = await requireSession()
    const letter = await findHoursLetter(data.letterId)
    if (!letter) throw new Error('Carta no encontrada')
    const allowed =
      letter.parentId.toHexString() === session.userId ||
      letter.sitterUserId.toHexString() === session.userId
    if (!allowed) throw new Error('No puedes ver esta carta')
    const publicLetter = toPublicLetter(letter)
    return {
      ...publicLetter,
      parentSignatureUrl: await displayAvatarUrl(publicLetter.parentSignatureUrl),
      sitterSignatureUrl: await displayAvatarUrl(publicLetter.sitterSignatureUrl),
    }
  })
