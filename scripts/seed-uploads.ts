import { randomUUID } from 'node:crypto'
import type { Db, ObjectId } from 'mongodb'
import { mongoEnv } from '../src/lib/env.ts'
import { tester } from './demo-catalog.ts'

const DEMO_PDF = Buffer.from(
  '%PDF-1.1\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Count 1/Kids[3 0 R]>>endobj\n3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 612 792]>>endobj\nxref\n0 4\n0000000000 65535 f \ntrailer<</Size 4/Root 1 0 R>>\nstartxref\n200\n%%EOF\n',
)

export async function attachDemoDocs(
  db: Db,
  users: { id: ObjectId; email: string; isSitter: boolean }[],
) {
  for (const user of users) {
    const patch: Record<string, unknown> = {
      signaturePublicUrl:
        user.email === tester.email ? '/demo/signJA.png' : '/demo/sign1.png',
    }
    if (user.isSitter) {
      const id = randomUUID()
      await db.collection('privateFiles').insertOne({
        _id: id,
        filename: 'constancia-estudios.pdf',
        contentType: 'application/pdf',
        bytes: DEMO_PDF,
        access: 'private',
        ownerId: user.id.toHexString(),
      })
      patch.constanciaPrivatePath = id
      patch.constanciaPrivateUrl = `/api/files/private/${id}`
    }
    await db.collection(mongoEnv().collection).updateOne({ _id: user.id }, { $set: patch })
  }
}
