import type { Db } from 'mongodb'
import {
  bookingsCol,
  coordinatorsCol,
  sittingsCol,
  hoursCol,
  hoursLettersCol,
  rosterCol,
  schoolsCol,
  sittersCol,
  usersCol,
} from '@/server/db/collections'

export async function ensureIndexes(db: Db) {
  await Promise.all([
    usersCol(db).createIndexes([
      { key: { clerkId: 1 }, unique: true, name: 'users_clerk' },
      { key: { email: 1 }, unique: true, name: 'users_email' },
      { key: { home: '2dsphere' }, name: 'users_home_2dsphere' },
    ]),
    sittersCol(db).createIndexes([
      { key: { userId: 1 }, unique: true, name: 'sitters_user' },
      { key: { location: '2dsphere' }, name: 'sitters_location_2dsphere' },
      { key: { schoolId: 1, enrollmentVerified: 1 }, name: 'sitters_school' },
    ]),
    bookingsCol(db).createIndexes([
      { key: { parentId: 1, createdAt: -1 }, name: 'bookings_parent' },
      { key: { sitterId: 1, createdAt: -1 }, name: 'bookings_sitter' },
      { key: { location: '2dsphere' }, name: 'bookings_location_2dsphere' },
    ]),
    sittingsCol(db).createIndexes([
      { key: { parentId: 1, startAt: -1 }, name: 'sittings_parent' },
      { key: { status: 1, startAt: 1 }, name: 'sittings_open' },
      { key: { claimedBySitterId: 1, status: 1, startAt: -1 }, name: 'sittings_sitter' },
      { key: { location: '2dsphere' }, name: 'sittings_location_2dsphere' },
    ]),
    hoursCol(db).createIndex({ sitterId: 1, createdAt: -1 }, { name: 'hours_sitter' }),
    hoursLettersCol(db).createIndexes([
      { key: { parentId: 1, issuedAt: -1 }, name: 'letters_parent' },
      { key: { sitterUserId: 1, issuedAt: -1 }, name: 'letters_sitter' },
    ]),
    schoolsCol(db).createIndex({ name: 1 }, { unique: true, name: 'schools_name' }),
    rosterCol(db).createIndex(
      { schoolId: 1, studentId: 1 },
      { unique: true, name: 'roster_student' },
    ),
    coordinatorsCol(db).createIndex({ email: 1 }, { unique: true, name: 'coord_email' }),
  ])
}
