export type IdKind = 'ine' | 'passport'
export type KycStatus = 'missing' | 'submitted' | 'verified' | 'rejected'

export type KycRecord = {
  status: KycStatus
  selfiePublicUrl?: string
  idKind?: IdKind
  idPrivatePath?: string
  idPrivateUrl?: string
  submittedAt?: Date
  verifiedAt?: Date
}
