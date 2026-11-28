import { z } from 'zod'

export const searchSchema = z.object({
  lng: z.coerce.number().min(-180).max(180),
  lat: z.coerce.number().min(-90).max(90),
  address: z.string().min(4),
  childrenCount: z.coerce.number().int().min(1).max(6),
})

export const createBookingSchema = searchSchema.extend({
  sitterId: z.string().min(1),
  notes: z.string().max(400).optional().default(''),
})

export const pinSchema = z.object({
  bookingId: z.string().min(1),
  pin: z.string().regex(/^\d{4}$/),
  kind: z.enum(['arrival', 'departure']),
})
