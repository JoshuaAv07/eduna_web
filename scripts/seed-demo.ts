import { config } from 'dotenv'
import { createClerkClient } from '@clerk/backend'
import { MongoClient, ObjectId } from 'mongodb'
import { DEFAULT_FLAGS } from '../src/types/flags.ts'
import {
  COORD_ID,
  DEMO_PASSWORD,
  SCHOOL_ID,
  coordinator,
  parents,
  sitters,
  tester,
} from './demo-catalog.ts'
import { ensureClerkUser, upsertAppUser, upsertSitterProfile } from './seed-people.ts'
import { replaceDemoSittings } from './seed-sittings.ts'

process.on('unhandledRejection', (err) => {
  console.error('unhandled', err)
})

config({ path: '.env.local' })
config({ path: '.env' })

const schoolId = new ObjectId(SCHOOL_ID)
const coordId = new ObjectId(COORD_ID)

function uri() {
  const user = encodeURIComponent(process.env.MONGO_USER ?? '')
  const pass = encodeURIComponent(process.env.MONGO_PASS ?? '')
  const host = process.env.MONGO_HOST ?? 'api-example.bx3ji.mongodb.net'
  return `mongodb+srv://${user}:${pass}@${host}/`
}

async function main() {
  const secretKey = process.env.CLERK_SECRET_KEY
  if (!secretKey) throw new Error('CLERK_SECRET_KEY missing')
  const clerk = createClerkClient({ secretKey })
  const mongo = new MongoClient(uri())
  await mongo.connect()
  const db = mongo.db(process.env.MONGO_DB ?? 'eduna')
  const parentIds: Record<string, ObjectId> = {}
  const sitterDocIds: Record<string, ObjectId> = {}

  await db.collection('featureFlags').updateOne(
    { _id: 'launch' },
    { $set: { ...DEFAULT_FLAGS, testerSitterEmails: [tester.email.toLowerCase()] } },
    { upsert: true },
  )
  await db.collection('schools').updateOne(
    { _id: schoolId },
    {
      $set: {
        name: 'Escuela Normal del Estado de Chihuahua',
        campus: 'Centro',
        city: 'Chihuahua',
        state: 'Chih.',
      },
    },
    { upsert: true },
  )

  for (const p of parents) {
    const cu = await ensureClerkUser(clerk, p.email, p.first, p.last)
    const doc = await upsertAppUser(db, {
      clerkId: cu.id,
      email: p.email,
      name: `${p.first} ${p.last}`,
      gender: 'female',
      modes: ['parent'],
      activeMode: 'parent',
      lng: p.lng,
      lat: p.lat,
      phone: '6141111111',
    })
    if (doc?._id) parentIds[p.key] = doc._id as ObjectId
  }

  for (const s of sitters) {
    const cu = await ensureClerkUser(clerk, s.email, s.first, s.last)
    const doc = await upsertAppUser(db, {
      clerkId: cu.id,
      email: s.email,
      name: `${s.first} ${s.last}`,
      gender: 'female',
      modes: ['parent', 'sitter'],
      activeMode: 'sitter',
      lng: s.lng,
      lat: s.lat,
      phone: '6142222222',
    })
    if (!doc?._id) continue
    const sitter = await upsertSitterProfile(db, {
      userId: doc._id as ObjectId,
      studentId: s.studentId,
      name: `${s.first} ${s.last}`,
      lng: s.lng,
      lat: s.lat,
      rate: s.rate,
      gender: 'female',
    })
    if (sitter?._id) sitterDocIds[s.key] = sitter._id as ObjectId
  }

  const alexisClerk = await ensureClerkUser(clerk, tester.email, tester.first, tester.last)
  const alexis = await upsertAppUser(db, {
    clerkId: alexisClerk.id,
    email: tester.email,
    name: `${tester.first} ${tester.last}`,
    gender: 'male',
    modes: ['parent', 'sitter'],
    activeMode: 'parent',
    lng: tester.lng,
    lat: tester.lat,
    phone: '6143333333',
  })
  if (alexis?._id) {
    parentIds.alexis = alexis._id as ObjectId
    const sitter = await upsertSitterProfile(db, {
      userId: alexis._id as ObjectId,
      studentId: tester.studentId,
      name: `${tester.first} ${tester.last}`,
      lng: tester.lng,
      lat: tester.lat,
      rate: tester.rate,
      gender: 'male',
      testMaleOverride: true,
    })
    if (sitter?._id) sitterDocIds.alexis = sitter._id as ObjectId
  }

  const coordUser = await ensureClerkUser(clerk, coordinator.email, coordinator.first, coordinator.last)
  await db.collection('coordinators').updateOne(
    { _id: coordId },
    { $set: { email: coordinator.email, name: `${coordinator.first} ${coordinator.last}`, schoolId } },
    { upsert: true },
  )
  await upsertAppUser(db, {
    clerkId: coordUser.id,
    email: coordinator.email,
    name: `${coordinator.first} ${coordinator.last}`,
    gender: 'female',
    modes: ['parent'],
    activeMode: 'parent',
    lng: tester.lng,
    lat: tester.lat,
    phone: '6144444444',
  })

  const count = await replaceDemoSittings(db, parentIds, sitterDocIds)
  await mongo.close()
  console.log('Demo seed complete. Password for generated test accounts:')
  console.log(DEMO_PASSWORD)
  console.log('Tester (male sitter allowlist):', tester.email)
  console.log('Sittings:', count)
}

main().catch((err) => {
  console.error('seed failed')
  console.error(err)
  process.exit(1)
})
