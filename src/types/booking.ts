import type { ObjectId } from 'mongodb'
import type { GeoPoint } from '@/types/geo'

export type BookingStatus =
  | 'requested'
  | 'accepted'
  | 'en_route'
  | 'arrived'
  | 'in_progress'
  | 'completed'
  | 'cancelled'

export type BookingDoc = {
  _id: ObjectId
  parentId: ObjectId
  sitterId: ObjectId
  status: BookingStatus
  address: string
  location: GeoPoint
  startAt: Date
  endAt?: Date
  childrenCount: number
  notes: string
  arrivalPin: string
  departurePin: string
  hoursLogged: number
  createdAt: Date
  updatedAt: Date
}
