import { createServerFn } from '@tanstack/react-start'
import { displayAvatarUrl } from '@/lib/storage'
import { readSession, requireSession } from '@/lib/session'
import { findUserById, toPublicUser } from '@/server/db/repositories/users'

export const meFn = createServerFn({ method: 'GET' }).handler(async () => {
  return readSession()
})

export const profileFn = createServerFn({ method: 'GET' }).handler(async () => {
  const session = await requireSession()
  const user = await findUserById(session.userId)
  if (!user) throw new Error('Usuario no encontrado')
  const publicUser = toPublicUser(user)
  return {
    ...publicUser,
    avatarPublicUrl: await displayAvatarUrl(user.avatarPublicUrl),
    signaturePublicUrl: await displayAvatarUrl(user.signaturePublicUrl),
  }
})
