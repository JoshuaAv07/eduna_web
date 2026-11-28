export type PackedFile = {
  filename: string
  contentType: string
  bytes: string
}

export async function packFormFile(form: FormData, key: string): Promise<PackedFile | null> {
  const value = form.get(key)
  if (!(value instanceof File) || value.size < 1) return null
  const bytes = Buffer.from(await value.arrayBuffer()).toString('base64')
  return {
    filename: value.name,
    contentType: value.type || 'application/octet-stream',
    bytes,
  }
}

export function unpackFile(file: PackedFile) {
  return {
    filename: file.filename,
    contentType: file.contentType,
    bytes: Buffer.from(file.bytes, 'base64'),
  }
}
