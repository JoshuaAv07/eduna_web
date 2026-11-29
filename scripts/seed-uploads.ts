import { randomUUID } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { Db, ObjectId } from 'mongodb'
import { mongoEnv } from '../src/lib/env.ts'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')

const DEMO_PDF = Buffer.from(
  '%PDF-1.1\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Count 1/Kids[3 0 R]>>endobj\n3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 612 792]>>endobj\nxref\n0 4\n0000000000 65535 f \ntrailer<</Size 4/Root 1 0 R>>\nstartxref\n200\n%%EOF\n',
)

async function storeFile(
  db: Db,
  ownerId: string,
  filename: string,
  contentType: string,
  bytes: Buffer,
  access: 'public' | 'private',
) {
  const id = randomUUID()
  await db.collection('privateFiles').insertOne({
    _id: id,
    filename,
    contentType,
    bytes,
    access,
    ownerId,
  })
  return { id, url: `/api/files/${access}/${id}` }
}

export async function attachDemoDocs(
  db: Db,
  users: { id: ObjectId; email: string; isSitter: boolean }[],
) {
  const signParent = await readFile(join(root, 'public/demo/sign1.png'))
  const signAlexis = await readFile(join(root, 'public/demo/signJA.png'))
  for (const user of users) {
    const png = user.email === '070201alexis@gmail.com' ? signAlexis : signParent
    const sign = await storeFile(
      db,
      user.id.toHexString(),
      'firma.png',
      'image/png',
      png,
      'public',
    )
    const patch: Record<string, unknown> = { signaturePublicUrl: sign.url }
    if (user.isSitter) {
      const doc = await storeFile(
        db,
        user.id.toHexString(),
        'constancia-estudios.pdf',
        'application/pdf',
        DEMO_PDF,
        'private',
      )
      patch.constanciaPrivatePath = doc.id
      patch.constanciaPrivateUrl = doc.url
    }
    await db.collection(mongoEnv().collection).updateOne(
      { _id: user.id },
      { $set: patch },
    )
  }
}
