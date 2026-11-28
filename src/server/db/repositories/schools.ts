import { ObjectId } from 'mongodb'
import { getDb } from '@/server/db/client'
import {
  coordinatorsCol,
  rosterCol,
  schoolsCol,
} from '@/server/db/collections'

export async function findSchoolById(id: ObjectId) {
  const db = await getDb()
  return schoolsCol(db).findOne({ _id: id })
}

export async function listSchools() {
  const db = await getDb()
  return schoolsCol(db).find().toArray()
}

export async function findRoster(schoolId: string, studentId: string) {
  const db = await getDb()
  return rosterCol(db).findOne({
    schoolId: new ObjectId(schoolId),
    studentId,
    active: true,
  })
}

export async function findCoordinatorByEmail(email: string) {
  const db = await getDb()
  return coordinatorsCol(db).findOne({ email: email.toLowerCase() })
}

export async function findCoordinatorById(id: string) {
  const db = await getDb()
  return coordinatorsCol(db).findOne({ _id: new ObjectId(id) })
}

export async function rosterForSchool(schoolId: string) {
  const db = await getDb()
  return rosterCol(db).find({ schoolId: new ObjectId(schoolId) }).toArray()
}
