import { z } from 'zod'

export const kycMetaSchema = z.object({
  idKind: z.enum(['ine', 'passport']),
})
