import { put } from '@vercel/blob'
import { blobToken } from '@/lib/env'
import { fileToBuffer, getStoredFile, savePrivateFile } from '@/server/db/repositories/files'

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
  folder: 'avatars' | 'kyc' | 'signatures' | 'constancia'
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

export async function displayAvatarUrl(url?: string) {
  if (!url) return url
  if (
    url.startsWith('data:') ||
    url.startsWith('http://') ||
    url.startsWith('https://') ||
    url.startsWith('/demo/')
  ) {
    return url
  }
  const id = url.split('/').pop()
  if (!id) return url
  const file = await getStoredFile(id)
  if (!file) return url
  const buf = fileToBuffer(file.bytes)
  return `data:${file.contentType || 'image/jpeg'};base64,${buf.toString('base64')}`
}
