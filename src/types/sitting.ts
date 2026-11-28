import type { ObjectId } from 'mongodb'
import type { GeoPoint } from '@/types/geo'

export type SittingStatus = 'open' | 'claimed' | 'cancelled'

export type SittingDoc = {
  _id: ObjectId
  parentId: ObjectId
  status: SittingStatus
  address: string
  location: GeoPoint
  startAt: Date
  childrenCount: number
  notes: string
  claimedBySitterId?: ObjectId
  bookingId?: ObjectId
  createdAt: Date
  updatedAt: Date
}

export type PublicSitting = {
  id: string
  address: string
  startAt: string
  childrenCount: number
  notes: string
  status: SittingStatus
}
