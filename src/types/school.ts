import type { ObjectId } from 'mongodb'

export type SchoolDoc = {
  _id: ObjectId
  name: string
  campus: string
  city: string
  state: string
}

export type RosterDoc = {
  _id: ObjectId
  schoolId: ObjectId
  studentId: string
  fullName: string
  coordinatorId: ObjectId
  active: boolean
}

export type CoordinatorDoc = {
  _id: ObjectId
  email: string
  name: string
  schoolId: ObjectId
}
