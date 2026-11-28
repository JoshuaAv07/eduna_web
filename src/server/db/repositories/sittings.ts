import { ObjectId } from 'mongodb'
import type { PublicSitting, SittingDoc } from '@/types/sitting'
import { getDb } from '@/server/db/client'
import { sittingsCol } from '@/server/db/collections'

export function toPublicSitting(doc: SittingDoc): PublicSitting {
  return {
    id: doc._id.toHexString(),
    address: doc.address,
    startAt: doc.startAt.toISOString(),
    childrenCount: doc.childrenCount,
    notes: doc.notes,
    status: doc.status,
  }
}

export async function insertSitting(doc: Omit<SittingDoc, '_id'>) {
  const db = await getDb()
  const result = await sittingsCol(db).insertOne(doc as SittingDoc)
  return { ...doc, _id: result.insertedId }
}

export async function sittingsForParent(parentId: string) {
  const db = await getDb()
  return sittingsCol(db)
    .find({ parentId: new ObjectId(parentId) })
    .sort({ startAt: -1 })
    .toArray()
}

export async function nearbyOpenSittings(lng: number, lat: number, maxMeters = 20_000) {
  const db = await getDb()
  return sittingsCol(db)
    .find({
      status: 'open',
      startAt: { $gte: new Date() },
      location: {
        $nearSphere: {
          $geometry: { type: 'Point', coordinates: [lng, lat] },
          $maxDistance: maxMeters,
        },
      },
    })
    .limit(30)
    .toArray()
}

export async function findSitting(id: string) {
  const db = await getDb()
  return sittingsCol(db).findOne({ _id: new ObjectId(id) })
}

export async function claimOpenSitting(sittingId: string, sitterId: ObjectId) {
  const db = await getDb()
  return sittingsCol(db).findOneAndUpdate(
    { _id: new ObjectId(sittingId), status: 'open' },
    {
      $set: {
        status: 'claimed',
        claimedBySitterId: sitterId,
        updatedAt: new Date(),
      },
    },
    { returnDocument: 'after' },
  )
}

export async function attachBooking(sittingId: ObjectId, bookingId: ObjectId) {
  const db = await getDb()
  await sittingsCol(db).updateOne({ _id: sittingId }, { $set: { bookingId, updatedAt: new Date() } })
}