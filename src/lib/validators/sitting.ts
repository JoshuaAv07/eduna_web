import { z } from 'zod'

export const postSittingSchema = z
  .object({
    address: z.string().min(4),
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    startHour: z.coerce.number().int().min(7).max(21),
    durationHours: z.coerce.number().int().min(1).max(6),
    childrenCount: z.coerce.number().int().min(1).max(6),
    notes: z.string().max(400).optional().default(''),
    lng: z.coerce.number().min(-180).max(180),
    lat: z.coerce.number().min(-90).max(90),
  })
  .refine((data) => data.startHour + data.durationHours <= 22, {
    message: 'El bloque no puede pasar de las 22:00',
  })

export const nearbySittingsSchema = z.object({
  lng: z.coerce.number().min(-180).max(180),
  lat: z.coerce.number().min(-90).max(90),
})

export const sittingIdSchema = z.object({
  sittingId: z.string().min(1),
})

export const claimSittingSchema = sittingIdSchema
