import { config } from 'dotenv'
import { createClerkClient } from '@clerk/backend'
import { MongoClient, ObjectId } from 'mongodb'
import {
  COORD_ID,
  DEMO_PASSWORD,
  SCHOOL_ID,
  coordinator,
  parents,
  sittingTemplates,
  sitters,
} from './demo-catalog.ts'

process.on('unhandledRejection', (err) => {
  console.error('unhandled', err)
})

config({ path: '.env.local' })
config({ path: '.env' })

const hour = 36e5
const schoolId = new ObjectId(SCHOOL_ID)
const coordId = new ObjectId(COORD_ID)

function uri() {
  const user = encodeURIComponent(process.env.MONGO_USER ?? '')
  const pass = encodeURIComponent(process.env.MONGO_PASS ?? '')
  const host = process.env.MONGO_HOST ?? 'api-example.bx3ji.mongodb.net'
  return `mongodb+srv://${user}:${pass}@${host}/`
}

async function ensureClerkUser(
  clerk: ReturnType<typeof createClerkClient>,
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

async function main() {
  const secretKey = process.env.CLERK_SECRET_KEY
  if (!secretKey) throw new Error('CLERK_SECRET_KEY missing')
  const clerk = createClerkClient({ secretKey })
  const mongo = new MongoClient(uri())
  await mongo.connect()
  const db = mongo.db(process.env.MONGO_DB ?? 'eduna')
  const users = db.collection(process.env.MONGO_COLLECTION ?? 'users')
  const now = new Date()

  const parentIds: Record<string, ObjectId> = {}
  const sitterUserIds: Record<string, ObjectId> = {}
  const sitterDocIds: Record<string, ObjectId> = {}

  for (const p of parents) {
    const cu = await ensureClerkUser(clerk, p.email, p.first, p.last)
    await users.updateOne(
      { clerkId: cu.id },
      {
        $set: {
          clerkId: cu.id,
          email: p.email,
          name: `${p.first} ${p.last}`,
          phone: '5511111111',
          gender: 'female',
          modes: ['parent'],
          activeMode: 'parent',
          kyc: { status: 'verified', verifiedAt: now },
          home: { type: 'Point', coordinates: [p.lng, p.lat] },
          updatedAt: now,
        },
        $setOnInsert: { createdAt: now },
      },
      { upsert: true },
    )
    const doc = await users.findOne({ clerkId: cu.id })
    if (doc?._id) parentIds[p.key] = doc._id as ObjectId
  }

  for (const s of sitters) {
    const cu = await ensureClerkUser(clerk, s.email, s.first, s.last)
    await users.updateOne(
      { clerkId: cu.id },
      {
        $set: {
          clerkId: cu.id,
          email: s.email,
          name: `${s.first} ${s.last}`,
          phone: '5522222222',
          gender: 'female',
          modes: ['parent', 'sitter'],
          activeMode: 'sitter',
          kyc: { status: 'verified', verifiedAt: now },
          home: { type: 'Point', coordinates: [s.lng, s.lat] },
          updatedAt: now,
        },
        $setOnInsert: { createdAt: now },
      },
      { upsert: true },
    )
    const doc = await users.findOne({ clerkId: cu.id })
    if (!doc?._id) continue
    sitterUserIds[s.key] = doc._id as ObjectId
    await db.collection('sitters').updateOne(
      { userId: doc._id },
      {
        $set: {
          userId: doc._id,
          schoolId,
          studentId: s.studentId,
          enrollmentVerified: true,
          coordinatorId: coordId,
          hourlyRateMxn: s.rate,
          available: true,
          gender: 'female',
          location: { type: 'Point', coordinates: [s.lng, s.lat] },
        },
        $setOnInsert: { hoursCompleted: 40, hoursTarget: 480, createdAt: now },
      },
      { upsert: true },
    )
    const sitter = await db.collection('sitters').findOne({ userId: doc._id })
    if (sitter?._id) sitterDocIds[s.key] = sitter._id as ObjectId
    await db.collection('normalesRoster').updateOne(
      { schoolId, studentId: s.studentId },
      {
        $setOnInsert: {
          schoolId,
          studentId: s.studentId,
          fullName: `${s.first} ${s.last}`,
          coordinatorId: coordId,
          active: true,
        },
      },
      { upsert: true },
    )
  }

  const coordUser = await ensureClerkUser(clerk, coordinator.email, coordinator.first, coordinator.last)
  await db.collection('coordinators').updateOne(
    { _id: coordId },
    { $set: { email: coordinator.email, name: `${coordinator.first} ${coordinator.last}`, schoolId } },
    { upsert: true },
  )
  await users.updateOne(
    { clerkId: coordUser.id },
    {
      $set: {
        clerkId: coordUser.id,
        email: coordinator.email,
        name: `${coordinator.first} ${coordinator.last}`,
        phone: '5533333333',
        modes: ['parent'],
        activeMode: 'parent',
        kyc: { status: 'verified', verifiedAt: now },
        updatedAt: now,
      },
      $setOnInsert: { createdAt: now },
    },
    { upsert: true },
  )

  await db.collection('sittings').deleteMany({ notes: /^\[demo\]/ })
  await db.collection('bookings').deleteMany({ notes: /^\[demo\]/ })

  const sittingIds: ObjectId[] = []
  for (const t of sittingTemplates) {
    const parentId = parentIds[t.parent]
    if (!parentId) continue
    const result = await db.collection('sittings').insertOne({
      parentId,
      status: 'open',
      address: t.address,
      location: { type: 'Point', coordinates: [t.lng, t.lat] },
      startAt: new Date(now.getTime() + t.hoursFromNow * hour),
      childrenCount: t.kids,
      notes: t.notes,
      createdAt: now,
      updatedAt: now,
    })
    sittingIds.push(result.insertedId)
  }

  const maria = sitterDocIds.maria
  const firstSitting = sittingIds[0]
  const lucia = parentIds.lucia
  if (maria && firstSitting && lucia) {
    await db.collection('sittings').updateOne(
      { _id: firstSitting },
      { $set: { status: 'claimed', claimedBySitterId: maria, updatedAt: now } },
    )
    const booking = await db.collection('bookings').insertOne({
      parentId: lucia,
      sitterId: maria,
      status: 'accepted',
      address: sittingTemplates[0].address,
      location: { type: 'Point', coordinates: [sittingTemplates[0].lng, sittingTemplates[0].lat] },
      startAt: new Date(now.getTime() + sittingTemplates[0].hoursFromNow * hour),
      childrenCount: sittingTemplates[0].kids,
      notes: '[demo] Reserva de prueba',
      arrivalPin: '4821',
      departurePin: '7390',
      hoursLogged: 0,
      createdAt: now,
      updatedAt: now,
    })
    await db.collection('sittings').updateOne({ _id: firstSitting }, { $set: { bookingId: booking.insertedId } })
  }

  await mongo.close()
  console.log('Demo seed complete. Password for all test accounts:')
  console.log(DEMO_PASSWORD)
  console.log('Parents:', parents.map((p) => p.email).join(', '))
  console.log('Sitters:', sitters.map((s) => s.email).join(', '))
  console.log('Coordinator:', coordinator.email)
}

main().catch((err) => {
  console.error('seed failed')
  console.error(err)
  process.exit(1)
})
