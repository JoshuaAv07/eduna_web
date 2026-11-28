import { ObjectId } from 'mongodb'
import { createServerFn } from '@tanstack/react-start'
import {
  nearbySittingsSchema,
  postSittingSchema,
  sittingIdSchema,
} from '@/lib/validators/sitting'
import { atPlaceHour } from '@/lib/hours'
import { assertProfileReady } from '@/lib/kyc-gate'
import { requireSession } from '@/lib/session'
import { createBookingPin } from '@/lib/pins'
import { point } from '@/types/geo'
import { insertBooking, setBookingStatus } from '@/server/db/repositories/bookings'
import { canBeSitter, getLaunchFlags } from '@/server/db/repositories/flags'
import { findSitterByUser } from '@/server/db/repositories/sitters'
import {
  attachBooking,
  cancelOpenSitting,
  claimOpenSitting,
  completedSittingsForSitter,
  findSitting,
  insertSitting,
  listOpenSittings,
  nearbyOpenSittings,
  reopenSitting,
  sittingsForParent,
  toPublicSitting,
} from '@/server/db/repositories/sittings'
import { findUserById } from '@/server/db/repositories/users'

export const postSittingFn = createServerFn({ method: 'POST' })
  .validator(postSittingSchema)
  .handler(async ({ data }) => {
    const session = await requireSession()
    const parent = await findUserById(session.userId)
    if (!parent) throw new Error('Usuario no encontrado')
    assertProfileReady(parent)
    const now = new Date()
    const created = []
    for (let i = 0; i < data.durationHours; i++) {
      const startAt = atPlaceHour(data.date, data.startHour + i)
      if (startAt.getTime() <= now.getTime()) {
        throw new Error('Cada hora debe ser futura')
      }
      created.push(
        await insertSitting({
          parentId: new ObjectId(session.userId),
          status: 'open',
          address: data.address,
          location: point(data.lng, data.lat),
          startAt,
          hours: 1,
          childrenCount: data.childrenCount,
          notes: data.notes ?? '',
          createdAt: now,
          updatedAt: now,
        }),
      )
    }
    return created.map(toPublicSitting)
  })

export const mySittingsFn = createServerFn({ method: 'GET' }).handler(async () => {
  const session = await requireSession()
  const rows = await sittingsForParent(session.userId)
  return rows.map(toPublicSitting)
})

export const openSittingsFn = createServerFn({ method: 'GET' }).handler(async () => {
  const rows = await listOpenSittings()
  return rows.map(toPublicSitting)
})

export const myCompletedSittingsFn = createServerFn({ method: 'GET' }).handler(async () => {
  const session = await requireSession()
  const sitter = await findSitterByUser(session.userId)
  if (!sitter) return []
  const rows = await completedSittingsForSitter(sitter._id.toHexString())
  const listed = []
  for (const row of rows) {
    const parent = await findUserById(row.parentId.toHexString())
    listed.push(toPublicSitting(row, parent?.name))
  }
  return listed
})

export const findSittingsFn = createServerFn({ method: 'POST' })
  .validator(nearbySittingsSchema)
  .handler(async ({ data }) => {
    await requireSession()
    const rows = await nearbyOpenSittings(data.lng, data.lat)
    return rows.map(toPublicSitting)
  })

export const claimSittingFn = createServerFn({ method: 'POST' })
  .validator(sittingIdSchema)
  .handler(async ({ data }) => {
    const session = await requireSession()
    const user = await findUserById(session.userId)
    if (!user) throw new Error('Usuario no encontrado')
    assertProfileReady(user)
    const flags = await getLaunchFlags()
    if (!canBeSitter(user, flags)) {
      throw new Error('El lanzamiento actual solo admite niñeras mujeres')
    }
    const sitter = await findSitterByUser(session.userId)
    const sitterId = sitter?._id ?? new ObjectId(session.userId)
    const sitting = await claimOpenSitting(data.sittingId, sitterId)
    if (!sitting) throw new Error('Ese sitting ya no está disponible')
    const now = new Date()
    const hours = sitting.hours ?? 1
    const booking = await insertBooking({
      parentId: sitting.parentId,
      sitterId,
      status: 'accepted',
      address: sitting.address,
      location: sitting.location,
      startAt: sitting.startAt,
      endAt: new Date(sitting.startAt.getTime() + hours * 36e5),
      childrenCount: sitting.childrenCount,
      notes: sitting.notes,
      arrivalPin: createBookingPin(),
      departurePin: createBookingPin(),
      hoursLogged: 0,
      createdAt: now,
      updatedAt: now,
    })
    await attachBooking(sitting._id, booking._id)
    return { sittingId: sitting._id.toHexString(), bookingId: booking._id.toHexString() }
  })

export const releaseSittingFn = createServerFn({ method: 'POST' })
  .validator(sittingIdSchema)
  .handler(async ({ data }) => {
    const session = await requireSession()
    const current = await findSitting(data.sittingId)
    const sitting = await reopenSitting(data.sittingId, session.userId)
    if (!sitting) throw new Error('No se pudo liberar esa hora')
    if (current?.bookingId) {
      await setBookingStatus(current.bookingId.toHexString(), 'cancelled')
    }
    return toPublicSitting(sitting)
  })

export const cancelSittingFn = createServerFn({ method: 'POST' })
  .validator(sittingIdSchema)
  .handler(async ({ data }) => {
    const session = await requireSession()
    const sitting = await cancelOpenSitting(data.sittingId, session.userId)
    if (!sitting) throw new Error('No se pudo quitar esa hora')
    return toPublicSitting(sitting)
  })
