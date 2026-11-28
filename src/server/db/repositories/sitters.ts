import { ObjectId } from 'mongodb'
import type { SitterDoc } from '@/types/sitter'
import { SERVICIO_SOCIAL_HOURS } from '@/types/sitter'
import { getDb } from '@/server/db/client'
import { sittersCol } from '@/server/db/collections'

export async function findSitterByUser(userId: string) {
  const db = await getDb()
  return sittersCol(db).findOne({ userId: new ObjectId(userId) })
}

export async function findSitterById(id: string) {
  const db = await getDb()
  return sittersCol(db).findOne({ _id: new ObjectId(id) })
}

export async function upsertSitter(
  userId: string,
  data: Omit<SitterDoc, '_id' | 'userId' | 'createdAt' | 'hoursCompleted' | 'hoursTarget'>,
) {
  const db = await getDb()
  await sittersCol(db).updateOne(
    { userId: new ObjectId(userId) },
    {
      $set: { ...data, userId: new ObjectId(userId) },
      $setOnInsert: {
        hoursCompleted: 0,
        hoursTarget: SERVICIO_SOCIAL_HOURS,
        createdAt: new Date(),
      },
    },
    { upsert: true },
  )
  return findSitterByUser(userId)
}

export async function addSitterHours(sitterId: ObjectId, hours: number) {
  const db = await getDb()
  await sittersCol(db).updateOne({ _id: sitterId }, { $inc: { hoursCompleted: hours } })
}

export async function sittersForSchool(schoolId: string) {
  const db = await getDb()
  return sittersCol(db).find({ schoolId: new ObjectId(schoolId) }).toArray()
}
