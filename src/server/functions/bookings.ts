import { ObjectId } from 'mongodb'
import { createServerFn } from '@tanstack/react-start'
import { createBookingSchema, pinSchema } from '@/lib/validators/booking'
import { requireSession } from '@/lib/session'
import { createBookingPin, pinsMatch } from '@/lib/pins'
import { point } from '@/types/geo'
import {
  bookingsFor,
  findBooking,
  insertBooking,
  setBookingStatus,
} from '@/server/db/repositories/bookings'
import { logHours } from '@/server/db/repositories/hours'
import { findSitterByUser } from '@/server/db/repositories/sitters'
import { findUserById } from '@/server/db/repositories/users'

export const createBookingFn = createServerFn({ method: 'POST' })
  .validator(createBookingSchema)
  .handler(async ({ data }) => {
    const session = await requireSession()
    const parent = await findUserById(session.userId)
    if (!parent || parent.kyc.status !== 'verified') {
      throw new Error('KYC obligatorio para reservar')
    }
    const now = new Date()
    const booking = await insertBooking({
      parentId: new ObjectId(session.userId),
      sitterId: new ObjectId(data.sitterId),
      status: 'requested',
      address: data.address,
      location: point(data.lng, data.lat),
      startAt: now,
      childrenCount: data.childrenCount,
      notes: data.notes ?? '',
      arrivalPin: createBookingPin(),
      departurePin: createBookingPin(),
      hoursLogged: 0,
      createdAt: now,
      updatedAt: now,
    })
    return { id: booking._id.toHexString(), status: booking.status }
  })

export const myBookingsFn = createServerFn({ method: 'GET' }).handler(async () => {
  const session = await requireSession()
  const sitter = await findSitterByUser(session.userId)
  const role = sitter ? 'sitter' : 'parent'
  const rows = await bookingsFor(sitter ? sitter._id.toHexString() : session.userId, role)
  return rows.map((b) => ({
    id: b._id.toHexString(),
    status: b.status,
    address: b.address,
    startAt: b.startAt.toISOString(),
    childrenCount: b.childrenCount,
    arrivalPin: role === 'parent' ? b.arrivalPin : undefined,
    departurePin: role === 'parent' && b.status === 'in_progress' ? b.departurePin : undefined,
  }))
})

export const verifyPinFn = createServerFn({ method: 'POST' })
  .validator(pinSchema)
  .handler(async ({ data }) => {
    const session = await requireSession()
    const booking = await findBooking(data.bookingId)
    if (!booking) throw new Error('Reserva no encontrada')
    const sitter = await findSitterByUser(session.userId)
    if (!sitter || !sitter._id.equals(booking.sitterId)) {
      throw new Error('Solo la niñera asignada puede validar el PIN')
    }
    const expected = data.kind === 'arrival' ? booking.arrivalPin : booking.departurePin
    if (!pinsMatch(data.pin, expected)) throw new Error('PIN incorrecto')
    if (data.kind === 'arrival') {
      await setBookingStatus(data.bookingId, 'in_progress')
      return { status: 'in_progress' as const }
    }
    const hours = Math.max(
      1,
      booking.endAt
        ? Math.round((booking.endAt.getTime() - booking.startAt.getTime()) / 36e5)
        : 1,
    )
    await setBookingStatus(data.bookingId, 'completed', {
      endAt: new Date(),
      hoursLogged: hours,
    })
    await logHours({
      sitterId: sitter._id,
      bookingId: booking._id,
      hours,
      note: 'Servicio Social — servicio completado',
    })
    return { status: 'completed' as const, hours }
  })
