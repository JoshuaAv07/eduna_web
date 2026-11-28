import { put } from '@vercel/blob'
import { blobToken } from '@/lib/env'
import { getStoredFile, savePrivateFile } from '@/server/db/repositories/files'

export type StoredFile = {
  path: string
  url: string
  access: 'public' | 'private'
}

export async function storeUpload(input: {
  ownerId: string
  filename: string
  contentType: string
  bytes: Buffer
  access: 'public' | 'private'
  folder: 'avatars' | 'kyc'
}): Promise<StoredFile> {
  const token = blobToken()
  const pathname = `${input.folder}/${input.ownerId}/${input.filename}`
  if (token) {
    const blob = await put(pathname, input.bytes, {
      access: input.access,
      token,
      contentType: input.contentType,
    })
    return { path: pathname, url: blob.url, access: input.access }
  }
  const id = await savePrivateFile({
    ownerId: input.ownerId,
    filename: input.filename,
    contentType: input.contentType,
    bytes: input.bytes,
    access: input.access,
  })
  const kind = input.access === 'public' ? 'public' : 'private'
  return { path: id, url: `/api/files/${kind}/${id}`, access: input.access }
}

export async function readStoredFile(id: string) {
  return getStoredFile(id)
}
