import { ObjectId } from 'mongodb'
import type { BookingDoc, BookingStatus } from '@/types/booking'
import { getDb } from '@/server/db/client'
import { bookingsCol } from '@/server/db/collections'

export async function insertBooking(doc: Omit<BookingDoc, '_id'>) {
  const db = await getDb()
  const result = await bookingsCol(db).insertOne(doc as BookingDoc)
  return { ...doc, _id: result.insertedId }
}

export async function findBooking(id: string) {
  const db = await getDb()
  return bookingsCol(db).findOne({ _id: new ObjectId(id) })
}

export async function bookingsFor(userId: string, role: 'parent' | 'sitter') {
  const db = await getDb()
  const key = role === 'parent' ? 'parentId' : 'sitterId'
  return bookingsCol(db)
    .find({ [key]: new ObjectId(userId) })
    .sort({ createdAt: -1 })
    .toArray()
}

export async function setBookingStatus(
  id: string,
  status: BookingStatus,
  extra: Partial<BookingDoc> = {},
) {
  const db = await getDb()
  await bookingsCol(db).updateOne(
    { _id: new ObjectId(id) },
    { $set: { status, ...extra, updatedAt: new Date() } },
  )
}
