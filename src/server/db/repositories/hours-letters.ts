import { ObjectId } from 'mongodb'
import type { BookingDoc } from '@/types/booking'
import type { HoursLetterDoc, PublicHoursLetter } from '@/types/hours-letter'
import type { SittingDoc } from '@/types/sitting'
import { DEFAULT_PLACE } from '@/lib/place'
import { getDb } from '@/server/db/client'
import { hoursLettersCol } from '@/server/db/collections'
import { bookingsFor } from '@/server/db/repositories/bookings'
import { claimedSittingsForParent } from '@/server/db/repositories/sittings'

export function toPublicLetter(doc: HoursLetterDoc): PublicHoursLetter {
  return {
    id: doc._id.toHexString(),
    parentName: doc.parentName,
    sitterName: doc.sitterName,
    studentId: doc.studentId,
    schoolName: doc.schoolName,
    hours: doc.hours,
    workDates: doc.workDates.map((d) => d.toISOString()),
    place: doc.place,
    issuedAt: doc.issuedAt.toISOString(),
    status: doc.status,
    parentSignatureUrl: doc.parentSignatureUrl,
    sitterSignatureUrl: doc.sitterSignatureUrl,
  }
}

function bookingHours(booking: BookingDoc) {
  if (booking.status === 'cancelled' || booking.status === 'requested') return 0
  if (booking.hoursLogged > 0) return booking.hoursLogged
  if (booking.endAt) return Math.max(1, Math.round((+booking.endAt - +booking.startAt) / 36e5))
  return 1
}

export function summarizeWork(sittings: SittingDoc[], bookings: BookingDoc[]) {
  let hours = 0
  const dates: Date[] = []
  for (const sitting of sittings) {
    hours += sitting.hours ?? 1
    dates.push(sitting.startAt)
  }
  const linked = new Set(sittings.map((s) => s.bookingId?.toHexString()).filter(Boolean))
  for (const booking of bookings) {
    if (linked.has(booking._id.toHexString())) continue
    const amount = bookingHours(booking)
    if (!amount) continue
    hours += amount
    dates.push(booking.startAt)
  }
  const workDates = [...new Map(dates.map((d) => [d.toISOString().slice(0, 10), d])).values()]
  return { hours, workDates }
}

export async function workWithSitter(parentId: string, sitterId: string) {
  const sittings = (await claimedSittingsForParent(parentId)).filter(
    (s) => s.claimedBySitterId?.toHexString() === sitterId,
  )
  const bookings = (await bookingsFor(parentId, 'parent')).filter(
    (b) => b.sitterId.toHexString() === sitterId,
  )
  return summarizeWork(sittings, bookings)
}

export function letterPlace() {
  return `${DEFAULT_PLACE.city}, ${DEFAULT_PLACE.state}`
}

export async function insertHoursLetter(doc: Omit<HoursLetterDoc, '_id'>) {
  const db = await getDb()
  const result = await hoursLettersCol(db).insertOne(doc as HoursLetterDoc)
  return { ...doc, _id: result.insertedId }
}

export async function findHoursLetter(id: string) {
  const db = await getDb()
  return hoursLettersCol(db).findOne({ _id: new ObjectId(id) })
}

export async function lettersForParent(parentId: string) {
  const db = await getDb()
  return hoursLettersCol(db)
    .find({ parentId: new ObjectId(parentId) })
    .sort({ issuedAt: -1 })
    .toArray()
}

export async function lettersForSitterUser(userId: string) {
  const db = await getDb()
  return hoursLettersCol(db)
    .find({ sitterUserId: new ObjectId(userId) })
    .sort({ issuedAt: -1 })
    .toArray()
}

export async function claimHoursLetter(id: string, userId: string) {
  const db = await getDb()
  return hoursLettersCol(db).findOneAndUpdate(
    {
      _id: new ObjectId(id),
      sitterUserId: new ObjectId(userId),
      status: 'issued',
    },
    { $set: { status: 'claimed', claimedAt: new Date() } },
    { returnDocument: 'after' },
  )
}
