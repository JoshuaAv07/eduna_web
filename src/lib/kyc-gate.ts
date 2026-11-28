import type { KycStatus } from '@/types/kyc'

export function assertKycVerified(status?: KycStatus) {
  if (status !== 'verified') {
    throw new Error('Sube tu identificación para publicar o tomar sittings')
  }
}
