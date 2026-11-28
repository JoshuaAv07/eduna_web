import { createServerFn } from '@tanstack/react-start'
import { readSession, requireSession } from '@/lib/session'
import { findUserById, toPublicUser } from '@/server/db/repositories/users'

export const meFn = createServerFn({ method: 'GET' }).handler(async () => {
  return readSession()
})

export const profileFn = createServerFn({ method: 'GET' }).handler(async () => {
  const session = await requireSession()
  const user = await findUserById(session.userId)
  if (!user) throw new Error('Usuario no encontrado')
  return toPublicUser(user)
})
