import { z } from 'zod'

export const profileExtrasSchema = z.object({
  phone: z.string().min(10).optional(),
  gender: z.enum(['female', 'male', 'other']).optional(),
})
