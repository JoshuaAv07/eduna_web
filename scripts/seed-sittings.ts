import { ObjectId, type Db } from 'mongodb'
import { atPlaceHour, ymdInPlace } from '../src/lib/hours.ts'
import { sittingTemplates, type SittingSeed } from './demo-catalog.ts'

export async function replaceDemoSittings(
  db: Db,
  parentIds: Record<string, ObjectId>,
  sitterDocIds: Record<string, ObjectId>,
) {
  const now = new Date()
  await db.collection('sittings').deleteMany({ notes: /^\[demo\]/ })
  await db.collection('bookings').deleteMany({ notes: /^\[demo\]/ })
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
  await claimFirstForAlexis(db, templates, sittingIds, parentIds, sitterDocIds, now)
  return sittingIds.length
}

async function claimFirstForAlexis(
  db: Db,
  templates: SittingSeed[],
  sittingIds: ObjectId[],
  parentIds: Record<string, ObjectId>,
  sitterDocIds: Record<string, ObjectId>,
  now: Date,
) {
  const alexisSitter = sitterDocIds.alexis
  const claimed = sittingIds[0]
  const lucia = parentIds.lucia
  if (!alexisSitter || !claimed || !lucia) return
  const startAt = atPlaceHour(ymdInPlace(templates[0].dayOffset), templates[0].startHour)
  await db.collection('sittings').updateOne(
    { _id: claimed },
    { $set: { status: 'claimed', claimedBySitterId: alexisSitter, updatedAt: now } },
  )
  const booking = await db.collection('bookings').insertOne({
    parentId: lucia,
    sitterId: alexisSitter,
    status: 'accepted',
    address: templates[0].address,
    location: { type: 'Point', coordinates: [templates[0].lng, templates[0].lat] },
    startAt,
    endAt: new Date(startAt.getTime() + 36e5),
    childrenCount: templates[0].kids,
    notes: '[demo] Alexis tomó este sitting',
    arrivalPin: '4821',
    departurePin: '7390',
    hoursLogged: 0,
    createdAt: now,
    updatedAt: now,
  })
  await db.collection('sittings').updateOne({ _id: claimed }, { $set: { bookingId: booking.insertedId } })
}
