import type { ObjectId } from 'mongodb'
import type { GeoPoint } from '@/types/geo'
import type { KycRecord } from '@/types/kyc'

export type AccountMode = 'parent' | 'sitter'
export type Gender = 'female' | 'male' | 'other'

export type UserDoc = {
  _id: ObjectId
  clerkId: string
  email: string
  name: string
  phone: string
  gender?: Gender
  modes: AccountMode[]
  activeMode: AccountMode
  avatarPublicUrl?: string
  occupation?: string
  workplace?: string
  schedule?: string
  signaturePublicUrl?: string
  constanciaPrivatePath?: string
  constanciaPrivateUrl?: string
  kyc: KycRecord
  home?: GeoPoint
  createdAt: Date
  updatedAt: Date
}

export type PublicUser = {
  id: string
  clerkId: string
  email: string
  name: string
  phone: string
  gender?: Gender
  modes: AccountMode[]
  activeMode: AccountMode
  avatarPublicUrl?: string
  occupation?: string
  workplace?: string
  schedule?: string
  signaturePublicUrl?: string
  kycStatus: KycRecord['status']
  needsSelfie: boolean
  hasIdDocument: boolean
  hasSignature: boolean
  hasConstancia: boolean
}
