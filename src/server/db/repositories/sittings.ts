import { ObjectId } from 'mongodb'
import type { PublicSitting, SittingDoc } from '@/types/sitting'
import { getDb } from '@/server/db/client'
import { sittingsCol } from '@/server/db/collections'

export function toPublicSitting(doc: SittingDoc, parentName?: string): PublicSitting {
  return {
    id: doc._id.toHexString(),
    address: doc.address,
    startAt: doc.startAt.toISOString(),
    hours: doc.hours ?? 1,
    childrenCount: doc.childrenCount,
    notes: doc.notes,
    status: doc.status,
    parentName,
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
    .find({ parentId: new ObjectId(parentId), status: { $ne: 'cancelled' } })
    .sort({ startAt: -1 })
    .toArray()
}

export async function listOpenSittings() {
  const db = await getDb()
  return sittingsCol(db)
    .find({ status: 'open', startAt: { $gte: new Date() } })
    .sort({ startAt: 1 })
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
    .limit(50)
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

export async function reopenSitting(sittingId: string, parentId: string) {
  const db = await getDb()
  return sittingsCol(db).findOneAndUpdate(
    { _id: new ObjectId(sittingId), parentId: new ObjectId(parentId), status: 'claimed' },
    {
      $set: { status: 'open', updatedAt: new Date() },
      $unset: { claimedBySitterId: '', bookingId: '' },
    },
    { returnDocument: 'after' },
  )
}

export async function claimedSittingsForParent(parentId: string) {
  const db = await getDb()
  return sittingsCol(db)
    .find({
      parentId: new ObjectId(parentId),
      status: { $in: ['claimed', 'completed'] },
      claimedBySitterId: { $exists: true },
    })
    .sort({ startAt: -1 })
    .toArray()
}

export async function completedSittingsForSitter(sitterId: string) {
  const db = await getDb()
  return sittingsCol(db)
    .find({ claimedBySitterId: new ObjectId(sitterId), status: 'completed' })
    .sort({ startAt: -1 })
    .toArray()
}

export async function cancelOpenSitting(sittingId: string, parentId: string) {
  const db = await getDb()
  return sittingsCol(db).findOneAndUpdate(
    { _id: new ObjectId(sittingId), parentId: new ObjectId(parentId), status: 'open' },
    { $set: { status: 'cancelled', updatedAt: new Date() } },
    { returnDocument: 'after' },
  )
}