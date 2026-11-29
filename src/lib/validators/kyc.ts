import { z } from 'zod'

export const kycMetaSchema = z.object({
  idKind: z.enum(['ine', 'passport']),
  occupation: z.string().trim().min(2).max(80),
  workplace: z.string().trim().min(2).max(120),
  schedule: z.string().trim().min(2).max(200),
})

const ID_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'application/pdf'])
const PHOTO_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp'])
const MAX_BYTES = 8 * 1024 * 1024

export function assertUpload(
  file: { filename: string; contentType: string; bytes: Buffer },
  kind: 'id' | 'photo' | 'png',
) {
  if (file.bytes.length < 1 || file.bytes.length > MAX_BYTES) {
    throw new Error('El archivo debe pesar menos de 8 MB')
  }
  const type = file.contentType.toLowerCase()
  const name = file.filename.toLowerCase()
  if (kind === 'png') {
    if (type !== 'image/png' && !name.endsWith('.png')) {
      throw new Error('La firma debe ser un archivo PNG')
    }
    return
  }
  const allowed = kind === 'id' ? ID_TYPES : PHOTO_TYPES
  const pdfOk = kind === 'id' && name.endsWith('.pdf')
  if (!allowed.has(type) && !pdfOk) {
    throw new Error(kind === 'id' ? 'Sube foto o PDF' : 'La foto debe ser JPG o PNG')
  }
}
