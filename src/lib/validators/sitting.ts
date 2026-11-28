import { z } from 'zod'

export const postSittingSchema = z.object({
  address: z.string().min(4),
  startAt: z.string().min(1),
  childrenCount: z.coerce.number().int().min(1).max(6),
  notes: z.string().max(400).optional().default(''),
  lng: z.coerce.number().min(-180).max(180),
  lat: z.coerce.number().min(-90).max(90),
})

export const nearbySittingsSchema = z.object({
  lng: z.coerce.number().min(-180).max(180),
  lat: z.coerce.number().min(-90).max(90),
})

export const claimSittingSchema = z.object({
  sittingId: z.string().min(1),
})
