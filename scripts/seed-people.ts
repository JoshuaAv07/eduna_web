import { ObjectId, type Db } from 'mongodb'
import type { createClerkClient } from '@clerk/backend'
import { COORD_ID, DEMO_PASSWORD, SCHOOL_ID } from './demo-catalog.ts'

type Clerk = ReturnType<typeof createClerkClient>
const schoolId = new ObjectId(SCHOOL_ID)
const coordId = new ObjectId(COORD_ID)

export async function ensureClerkUser(
  clerk: Clerk,
  email: string,
  first: string,
  last: string,
) {
  const existing = await clerk.users.getUserList({ emailAddress: [email], limit: 1 })
  if (existing.data[0]) return existing.data[0]
  return clerk.users.createUser({
    emailAddress: [email],
    password: DEMO_PASSWORD,
    firstName: first,
    lastName: last,
    skipPasswordChecks: true,
    legalAcceptedAt: new Date(),
  })
}

export async function upsertAppUser(
  db: Db,
  input: {
    clerkId: string
    email: string
    name: string
    gender: 'female' | 'male' | 'other'
    modes: Array<'parent' | 'sitter'>
    activeMode: 'parent' | 'sitter'
    lng: number
    lat: number
    phone: string
    occupation?: string
    workplace?: string
    schedule?: string
  },
) {
  const users = db.collection(process.env.MONGO_COLLECTION ?? 'users')
  const now = new Date()
  await users.updateOne(
    { clerkId: input.clerkId },
    {
      $set: {
        clerkId: input.clerkId,
        email: input.email.toLowerCase(),
        name: input.name,
        phone: input.phone,
        gender: input.gender,
        modes: input.modes,
        activeMode: input.activeMode,
        kyc: { status: 'verified', verifiedAt: now },
        occupation:
          input.occupation ??
          (input.modes.includes('sitter') ? 'Estudiante de Escuela Normal' : 'Madre trabajadora'),
        workplace:
          input.workplace ??
          (input.modes.includes('sitter')
            ? 'Escuela Normal del Estado de Chihuahua'
            : 'Empleo en Chihuahua'),
        schedule:
          input.schedule ??
          (input.modes.includes('sitter') ? 'Clases lun–vie 7:00–14:00' : 'Turno lun–vie 14:00–22:00'),
        home: { type: 'Point', coordinates: [input.lng, input.lat] },
        updatedAt: now,
      },
      $setOnInsert: { createdAt: now },
    },
    { upsert: true },
  )
  return users.findOne({ clerkId: input.clerkId })
}

export async function upsertSitterProfile(
  db: Db,
  input: {
    userId: ObjectId
    studentId: string
    name: string
    lng: number
    lat: number
    rate: number
    gender: 'female' | 'male' | 'other'
    testMaleOverride?: boolean
  },
) {
  const now = new Date()
  await db.collection('sitters').updateOne(
    { userId: input.userId },
    {
      $set: {
        userId: input.userId,
        schoolId,
        studentId: input.studentId,
        enrollmentVerified: true,
        coordinatorId: coordId,
        hourlyRateMxn: input.rate,
        available: true,
        gender: input.gender,
        testMaleOverride: input.testMaleOverride ?? false,
        location: { type: 'Point', coordinates: [input.lng, input.lat] },
      },
      $setOnInsert: { hoursCompleted: 40, hoursTarget: 480, createdAt: now },
    },
    { upsert: true },
  )
  await db.collection('normalesRoster').updateOne(
    { schoolId, studentId: input.studentId },
    {
      $setOnInsert: {
        schoolId,
        studentId: input.studentId,
        fullName: input.name,
        coordinatorId: coordId,
        active: true,
      },
    },
    { upsert: true },
  )
  return db.collection('sitters').findOne({ userId: input.userId })
}
