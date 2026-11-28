import type { UserDoc } from '@/types/user'

export function profileReady(user: Pick<UserDoc, 'kyc' | 'occupation' | 'workplace' | 'schedule'>) {
  return (
    user.kyc.status === 'verified' &&
    Boolean(user.occupation?.trim()) &&
    Boolean(user.workplace?.trim()) &&
    Boolean(user.schedule?.trim())
  )
}

export function assertProfileReady(user: Pick<UserDoc, 'kyc' | 'occupation' | 'workplace' | 'schedule'>) {
  if (!profileReady(user)) {
    throw new Error('Completa foto, identificación y tu horario de trabajo o estudio')
  }
}
