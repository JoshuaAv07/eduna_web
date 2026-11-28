import { randomUUID } from 'node:crypto'
import { getDb } from '@/server/db/client'
import { filesCol } from '@/server/db/collections'

export async function savePrivateFile(input: {
  ownerId: string
  filename: string
  contentType: string
  bytes: Buffer
  access: 'public' | 'private'
}) {
  const db = await getDb()
  const id = randomUUID()
  await filesCol(db).insertOne({
    _id: id,
    filename: input.filename,
    contentType: input.contentType,
    bytes: input.bytes,
    access: input.access,
    ownerId: input.ownerId,
  })
  return id
}

export async function getStoredFile(id: string) {
  const db = await getDb()
  return filesCol(db).findOne({ _id: id })
}

export function fileToBuffer(bytes: unknown): Buffer {
  if (Buffer.isBuffer(bytes)) return Buffer.from(bytes)
  if (bytes instanceof Uint8Array) {
    return Buffer.from(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  }
  if (bytes && typeof bytes === 'object' && 'buffer' in bytes) {
    const raw = bytes as { buffer: ArrayBuffer; byteOffset?: number; byteLength?: number }
    if (typeof raw.byteLength === 'number') {
      return Buffer.from(raw.buffer, raw.byteOffset ?? 0, raw.byteLength)
    }
    return Buffer.from(raw.buffer)
  }
  throw new Error('Archivo ilegible')
}