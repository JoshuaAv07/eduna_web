import type { Collection, Db } from 'mongodb'
import type { BookingDoc } from '@/types/booking'
import type { SittingDoc } from '@/types/sitting'
import type { CoordinatorDoc, RosterDoc, SchoolDoc } from '@/types/school'
import type { FeatureFlags } from '@/types/flags'
import type { HoursLetterDoc } from '@/types/hours-letter'
import type { HoursLedgerDoc, SitterDoc } from '@/types/sitter'
import type { UserDoc } from '@/types/user'
import { mongoEnv } from '@/lib/env'

export type FlagDoc = { _id: string } & FeatureFlags
export type FileDoc = {
  _id: string
  filename: string
  contentType: string
  bytes: BinaryLike
  access: 'public' | 'private'
  ownerId: string
}

type BinaryLike = { buffer: Buffer }

export function usersCol(db: Db): Collection<UserDoc> {
  return db.collection(mongoEnv().collection)
}

export function sittersCol(db: Db): Collection<SitterDoc> {
  return db.collection('sitters')
}

export function bookingsCol(db: Db): Collection<BookingDoc> {
  return db.collection('bookings')
}

export function sittingsCol(db: Db): Collection<SittingDoc> {
  return db.collection('sittings')
}

export function flagsCol(db: Db): Collection<FlagDoc> {
  return db.collection('featureFlags')
}

export function schoolsCol(db: Db): Collection<SchoolDoc> {
  return db.collection('schools')
}

export function rosterCol(db: Db): Collection<RosterDoc> {
  return db.collection('normalesRoster')
}

export function coordinatorsCol(db: Db): Collection<CoordinatorDoc> {
  return db.collection('coordinators')
}

export function hoursCol(db: Db): Collection<HoursLedgerDoc> {
  return db.collection('hoursLedger')
}

export function hoursLettersCol(db: Db): Collection<HoursLetterDoc> {
  return db.collection('hoursLetters')
}

export function filesCol(db: Db) {
  return db.collection<{
    _id: string
    filename: string
    contentType: string
    bytes: Buffer
    access: 'public' | 'private'
    ownerId: string
  }>('privateFiles')
}
