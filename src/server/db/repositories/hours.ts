import { ObjectId } from 'mongodb'
import { getDb } from '@/server/db/client'
import { hoursCol } from '@/server/db/collections'
import { addSitterHours } from '@/server/db/repositories/sitters'

export async function logHours(input: {
  sitterId: ObjectId
  bookingId: ObjectId
  hours: number
  note: string
}) {
  const db = await getDb()
  await hoursCol(db).insertOne({
    sitterId: input.sitterId,
    bookingId: input.bookingId,
    hours: input.hours,
    note: input.note,
    createdAt: new Date(),
  } as never)
  await addSitterHours(input.sitterId, input.hours)
}

export async function ledgerForSitter(sitterId: string) {
  const db = await getDb()
  return hoursCol(db)
    .find({ sitterId: new ObjectId(sitterId) })
    .sort({ createdAt: -1 })
    .toArray()
}
