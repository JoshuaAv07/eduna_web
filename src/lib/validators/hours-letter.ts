import { z } from 'zod'

export const generateLetterSchema = z.object({
  sitterId: z.string().min(1),
})

export const letterIdSchema = z.object({
  letterId: z.string().min(1),
})
