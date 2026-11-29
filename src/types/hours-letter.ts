import type { ObjectId } from 'mongodb'

export type HoursLetterStatus = 'issued' | 'claimed'

export type HoursLetterDoc = {
  _id: ObjectId
  parentId: ObjectId
  sitterId: ObjectId
  sitterUserId: ObjectId
  parentName: string
  sitterName: string
  studentId: string
  schoolName: string
  hours: number
  workDates: Date[]
  place: string
  issuedAt: Date
  status: HoursLetterStatus
  claimedAt?: Date
  parentSignatureUrl?: string
  sitterSignatureUrl?: string
}

export type PublicHoursLetter = {
  id: string
  parentName: string
  sitterName: string
  studentId: string
  schoolName: string
  hours: number
  workDates: string[]
  place: string
  issuedAt: string
  status: HoursLetterStatus
  parentSignatureUrl?: string
  sitterSignatureUrl?: string
}
