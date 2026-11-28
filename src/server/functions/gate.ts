import { redirect } from '@tanstack/react-router'
import { createServerFn } from '@tanstack/react-start'
import { profileReady } from '@/lib/kyc-gate'
import { readSession } from '@/lib/session'
import { findUserById } from '@/server/db/repositories/users'

export const requireUserFn = createServerFn({ method: 'GET' }).handler(async () => {
  const session = await readSession()
  if (!session) throw redirect({ to: '/sign-in' })
  return session
})

export const requireVerifiedFn = createServerFn({ method: 'GET' }).handler(async () => {
  const session = await readSession()
  if (!session) throw redirect({ to: '/sign-in' })
  if (session.role !== 'user') return session
  const user = await findUserById(session.userId)
  if (!user || !profileReady(user)) throw redirect({ to: '/kyc' })
  return session
})
