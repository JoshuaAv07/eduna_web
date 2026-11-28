import { z } from 'zod'

export const onboardingSchema = z.object({
  schoolId: z.string().min(1),
  studentId: z.string().min(4),
  hourlyRateMxn: z.coerce.number().min(80).max(800),
  lng: z.coerce.number().min(-180).max(180),
  lat: z.coerce.number().min(-90).max(90),
})

export const modeSchema = z.object({
  mode: z.enum(['parent', 'sitter']),
})
