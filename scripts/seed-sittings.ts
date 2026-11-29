import { ObjectId, type Db } from 'mongodb'
import { atPlaceHour, ymdInPlace } from '../src/lib/hours.ts'
import { DEFAULT_PLACE } from '../src/lib/place.ts'
import { mongoEnv } from '../src/lib/env.ts'
import { sittingTemplates, tester, type SittingSeed } from './demo-catalog.ts'

const COMPLETED_INDEXES = [0, 3, 6]

export async function replaceDemoSittings(
  db: Db,
  parentIds: Record<string, ObjectId>,
  sitterDocIds: Record<string, ObjectId>,
) {
  const now = new Date()
  await db.collection('sittings').deleteMany({ notes: /^\[demo\]/ })
  await db.collection('bookings').deleteMany({ notes: /^\[demo\]/ })
  await db.collection('hoursLedger').deleteMany({ note: /^\[demo\]/ })
  await db.collection('hoursLetters').deleteMany({ studentId: tester.studentId })
  const templates = sittingTemplates()
  const sittingIds: ObjectId[] = []
  for (const t of templates) {
    const parentId = parentIds[t.parent]
    if (!parentId) continue
    const startAt = atPlaceHour(ymdInPlace(t.dayOffset), t.startHour)
    const result = await db.collection('sittings').insertOne({
      parentId,
      status: 'open',
      address: t.address,
      location: { type: 'Point', coordinates: [t.lng, t.lat] },
      startAt,
      hours: 1,
      childrenCount: t.kids,
      notes: t.notes,
      createdAt: now,
      updatedAt: now,
    })
    sittingIds.push(result.insertedId)
  }
  await completeForAlexis(db, templates, sittingIds, parentIds, sitterDocIds, now)
  return sittingIds.length
}

async function completeForAlexis(
  db: Db,
  templates: SittingSeed[],
  sittingIds: ObjectId[],
  parentIds: Record<string, ObjectId>,
  sitterDocIds: Record<string, ObjectId>,
  now: Date,
) {
  const alexisSitter = sitterDocIds.alexis
  const alexisUser = parentIds.alexis
  if (!alexisSitter || !alexisUser) return
  const workDates: Date[] = []
  let hours = 0
  for (const i of COMPLETED_INDEXES) {
    const t = templates[i]
    const sittingId = sittingIds[i]
    const parentId = parentIds[t.parent]
    if (!sittingId || !parentId) continue
    const startAt = atPlaceHour(ymdInPlace(-(i + 1)), t.startHour)
    const endAt = new Date(startAt.getTime() + 36e5)
    const booking = await db.collection('bookings').insertOne({
      parentId,
      sitterId: alexisSitter,
      status: 'completed',
      address: t.address,
      location: { type: 'Point', coordinates: [t.lng, t.lat] },
      startAt,
      endAt,
      childrenCount: t.kids,
      notes: '[demo] Sitting completado por Alexis',
      arrivalPin: '4821',
      departurePin: '7390',
      hoursLogged: 1,
      createdAt: now,
      updatedAt: now,
    })
    await db.collection('sittings').updateOne(
      { _id: sittingId },
      {
        $set: {
          status: 'completed',
          claimedBySitterId: alexisSitter,
          bookingId: booking.insertedId,
          startAt,
          notes: '[demo] Sitting completado por Alexis',
          updatedAt: now,
        },
      },
    )
    await db.collection('hoursLedger').insertOne({
      sitterId: alexisSitter,
      bookingId: booking.insertedId,
      hours: 1,
      note: '[demo] Hora de servicio social',
      createdAt: now,
    })
    hours += 1
    workDates.push(startAt)
  }
  await db.collection('sitters').updateOne(
    { _id: alexisSitter },
    { $set: { hoursCompleted: 40 + hours } },
  )
  const users = db.collection(mongoEnv().collection)
  const lucia = parentIds.lucia
    ? await users.findOne({ _id: parentIds.lucia })
    : null
  const alexis = await users.findOne({ _id: alexisUser })
  await db.collection('hoursLetters').insertOne({
    parentId: parentIds.lucia ?? alexisUser,
    sitterId: alexisSitter,
    sitterUserId: alexisUser,
    parentName: 'Lucía Hernández',
    sitterName: `${tester.first} ${tester.last}`,
    studentId: tester.studentId,
    schoolName: 'Escuela Normal del Estado de Chihuahua',
    hours,
    workDates,
    place: `${DEFAULT_PLACE.city}, ${DEFAULT_PLACE.state}`,
    issuedAt: now,
    status: 'issued',
    parentSignatureUrl: lucia?.signaturePublicUrl,
    sitterSignatureUrl: alexis?.signaturePublicUrl,
  })
}
