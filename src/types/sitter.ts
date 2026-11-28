import type { ObjectId } from 'mongodb'
import type { GeoPoint } from '@/types/geo'

export const SERVICIO_SOCIAL_HOURS = 480

export type SitterDoc = {
  _id: ObjectId
  userId: ObjectId
  schoolId: ObjectId
  studentId: string
  enrollmentVerified: boolean
  coordinatorId: ObjectId
  hoursCompleted: number
  hoursTarget: number
  hourlyRateMxn: number
  available: boolean
  gender: 'female' | 'male' | 'other'
  testMaleOverride?: boolean
  location?: GeoPoint
  createdAt: Date
}

export type HoursLedgerDoc = {
  _id: ObjectId
  sitterId: ObjectId
  bookingId: ObjectId
  hours: number
  note: string
  createdAt: Date
}
