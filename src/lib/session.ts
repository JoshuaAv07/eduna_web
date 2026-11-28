import { auth, clerkClient } from '@clerk/tanstack-react-start/server'
import type { SessionPayload } from '@/types/session'
import { findCoordinatorByEmail } from '@/server/db/repositories/schools'
import { upsertByClerkId } from '@/server/db/repositories/users'

export async function readSession(): Promise<SessionPayload | null> {
  const { isAuthenticated, userId } = await auth()
  if (!isAuthenticated || !userId) return null

  const clerkUser = await clerkClient().users.getUser(userId)
  const email =
    clerkUser.primaryEmailAddress?.emailAddress ??
    clerkUser.emailAddresses[0]?.emailAddress
  if (!email) throw new Error('La cuenta de Clerk no tiene correo')

  const name =
    [clerkUser.firstName, clerkUser.lastName].filter(Boolean).join(' ') ||
    clerkUser.username ||
    email

  const appUser = await upsertByClerkId({
    clerkId: userId,
    email,
    name,
    avatarPublicUrl: clerkUser.hasImage ? clerkUser.imageUrl : undefined,
  })

  const coordinator = await findCoordinatorByEmail(email)
  return {
    userId: appUser._id.toHexString(),
    clerkId: userId,
    email: appUser.email,
    role: coordinator ? 'coordinator' : 'user',
    coordinatorId: coordinator?._id.toHexString(),
    mode: appUser.activeMode,
    kycStatus: appUser.kyc.status,
    needsSelfie: appUser.kyc.status !== 'verified' && !appUser.avatarPublicUrl,
  }
}

export async function requireSession() {
  const session = await readSession()
  if (!session) throw new Error('Inicia sesión para continuar')
  return session
}
