import type { KycStatus } from '@/types/kyc'
import type { AccountMode } from '@/types/user'

export type SessionPayload = {
  userId: string
  clerkId: string
  email: string
  role: 'user' | 'coordinator'
  coordinatorId?: string
  mode?: AccountMode
  kycStatus: KycStatus
  needsSelfie: boolean
}
