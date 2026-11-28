import { ObjectId } from 'mongodb'
import { createServerFn } from '@tanstack/react-start'
import {
  claimSittingSchema,
  nearbySittingsSchema,
  postSittingSchema,
} from '@/lib/validators/sitting'
import { requireSession } from '@/lib/session'
import { createBookingPin } from '@/lib/pins'
import { point } from '@/types/geo'
import { insertBooking } from '@/server/db/repositories/bookings'
import { genderAllowed, getLaunchFlags } from '@/server/db/repositories/flags'
import { findSitterByUser } from '@/server/db/repositories/sitters'
import {
  attachBooking,
  claimOpenSitting,
  insertSitting,
  nearbyOpenSittings,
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
    const startAt = new Date(data.startAt)
    if (Number.isNaN(startAt.getTime()) || startAt.getTime() < Date.now()) {
      throw new Error('La hora del sitting debe ser futura')
    }
    const now = new Date()
    const sitting = await insertSitting({
      parentId: new ObjectId(session.userId),
      status: 'open',
      address: data.address,
      location: point(data.lng, data.lat),
      startAt,
      childrenCount: data.childrenCount,
      notes: data.notes ?? '',
      createdAt: now,
      updatedAt: now,
    })
    return toPublicSitting(sitting)
  })

export const mySittingsFn = createServerFn({ method: 'GET' }).handler(async () => {
  const session = await requireSession()
  const rows = await sittingsForParent(session.userId)
  return rows.map(toPublicSitting)
})

export const findSittingsFn = createServerFn({ method: 'POST' })
  .validator(nearbySittingsSchema)
  .handler(async ({ data }) => {
    await requireSession()
    const rows = await nearbyOpenSittings(data.lng, data.lat)
    return rows.map(toPublicSitting)
  })

export const claimSittingFn = createServerFn({ method: 'POST' })
  .validator(claimSittingSchema)
  .handler(async ({ data }) => {
    const session = await requireSession()
    const user = await findUserById(session.userId)
    if (!user) throw new Error('Usuario no encontrado')
    const flags = await getLaunchFlags()
    if (user.gender && !genderAllowed(user.gender, flags)) {
      throw new Error('El lanzamiento actual solo admite niñeras mujeres')
    }
    const sitter = await findSitterByUser(session.userId)
    const sitterId = sitter?._id ?? new ObjectId(session.userId)
    const sitting = await claimOpenSitting(data.sittingId, sitterId)
    if (!sitting) throw new Error('Ese sitting ya no está disponible')
    const now = new Date()
    const booking = await insertBooking({
      parentId: sitting.parentId,
      sitterId,
      status: 'accepted',
      address: sitting.address,
      location: sitting.location,
      startAt: sitting.startAt,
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
