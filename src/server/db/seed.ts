import { ObjectId, type Db } from 'mongodb'
import { DEFAULT_FLAGS } from '@/types/flags'
import {
  coordinatorsCol,
  flagsCol,
  rosterCol,
  schoolsCol,
} from '@/server/db/collections'

const SCHOOL_ID = new ObjectId('000000000000000000000001')
const COORD_ID = new ObjectId('000000000000000000000002')

export async function seedLaunchData(db: Db) {
  await flagsCol(db).updateOne(
    { _id: 'launch' },
    { $setOnInsert: { _id: 'launch', ...DEFAULT_FLAGS } },
    { upsert: true },
  )

  await schoolsCol(db).updateOne(
    { _id: SCHOOL_ID },
    {
      $set: {
        name: 'Escuela Normal del Estado de Chihuahua',
        campus: 'Centro',
        city: 'Chihuahua',
        state: 'Chih.',
      },
      $setOnInsert: { _id: SCHOOL_ID },
    },
    { upsert: true },
  )

  await coordinatorsCol(db).updateOne(
    { _id: COORD_ID },
    {
      $setOnInsert: {
        _id: COORD_ID,
        email: 'coordinacion@ensm.eduna.mx',
        name: 'Coordinación ENSM',
        schoolId: SCHOOL_ID,
      },
      $unset: { passwordHash: '' },
    },
    { upsert: true },
  )

  await rosterCol(db).updateOne(
    { schoolId: SCHOOL_ID, studentId: 'ENSM-2026-0148' },
    {
      $setOnInsert: {
        schoolId: SCHOOL_ID,
        studentId: 'ENSM-2026-0148',
        fullName: 'María Fernanda López',
        coordinatorId: COORD_ID,
        active: true,
      },
    },
    { upsert: true },
  )
}
