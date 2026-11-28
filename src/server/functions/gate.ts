import { redirect } from '@tanstack/react-router'
import { createServerFn } from '@tanstack/react-start'
import { readSession } from '@/lib/session'

export const requireUserFn = createServerFn({ method: 'GET' }).handler(async () => {
  const session = await readSession()
  if (!session) throw redirect({ to: '/sign-in' })
  return session
})

export const requireVerifiedFn = createServerFn({ method: 'GET' }).handler(async () => {
  const session = await readSession()
  if (!session) throw redirect({ to: '/sign-in' })
  if (session.role === 'user' && session.kycStatus !== 'verified') {
    throw redirect({ to: '/kyc' })
  }
  return session
})
