import type { UserDoc } from '@/types/user'

export function profileReady(
  user: Pick<
    UserDoc,
    'kyc' | 'occupation' | 'workplace' | 'schedule' | 'signaturePublicUrl' | 'constanciaPrivatePath' | 'modes'
  >,
) {
  const core =
    user.kyc.status === 'verified' &&
    Boolean(user.occupation?.trim()) &&
    Boolean(user.workplace?.trim()) &&
    Boolean(user.schedule?.trim()) &&
    Boolean(user.signaturePublicUrl)
  if (user.modes?.includes('sitter')) return core && Boolean(user.constanciaPrivatePath)
  return core
}

export function assertProfileReady(
  user: Pick<
    UserDoc,
    'kyc' | 'occupation' | 'workplace' | 'schedule' | 'signaturePublicUrl' | 'constanciaPrivatePath' | 'modes'
  >,
) {
  if (!profileReady(user)) {
    throw new Error('Completa foto, identificación, firma PNG y, si eres sitter, tu constancia de estudios')
  }
}
