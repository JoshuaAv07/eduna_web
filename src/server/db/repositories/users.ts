import { ObjectId } from 'mongodb'
import type { AccountMode, PublicUser, UserDoc } from '@/types/user'
import { getDb } from '@/server/db/client'
import { usersCol } from '@/server/db/collections'

export function toPublicUser(user: UserDoc): PublicUser {
  return {
    id: user._id.toHexString(),
    clerkId: user.clerkId,
    email: user.email,
    name: user.name,
    phone: user.phone,
    gender: user.gender,
    modes: user.modes,
    activeMode: user.activeMode,
    avatarPublicUrl: user.avatarPublicUrl,
    occupation: user.occupation,
    workplace: user.workplace,
    schedule: user.schedule,
    signaturePublicUrl: user.signaturePublicUrl,
    kycStatus: user.kyc.status,
    needsSelfie: !user.avatarPublicUrl,
    hasIdDocument: Boolean(user.kyc.idPrivatePath),
    hasSignature: Boolean(user.signaturePublicUrl),
    hasConstancia: Boolean(user.constanciaPrivatePath),
  }
}

export async function findUserByEmail(email: string) {
  const db = await getDb()
  return usersCol(db).findOne({ email: email.toLowerCase() })
}

export async function findUserByClerkId(clerkId: string) {
  const db = await getDb()
  return usersCol(db).findOne({ clerkId })
}

export async function findUserById(id: string) {
  const db = await getDb()
  return usersCol(db).findOne({ _id: new ObjectId(id) })
}

export async function upsertByClerkId(input: {
  clerkId: string
  email: string
  name: string
  avatarPublicUrl?: string
}) {
  const db = await getDb()
  const now = new Date()
  const email = input.email.toLowerCase()
  await usersCol(db).updateOne(
    { clerkId: input.clerkId },
    {
      $set: {
        email,
        name: input.name,
        updatedAt: now,
      },
      $setOnInsert: {
        clerkId: input.clerkId,
        phone: '',
        modes: ['parent'],
        activeMode: 'parent',
        kyc: { status: 'missing' },
        avatarPublicUrl: input.avatarPublicUrl,
        createdAt: now,
      },
    },
    { upsert: true },
  )
  if (input.avatarPublicUrl) {
    await usersCol(db).updateOne(
      {
        clerkId: input.clerkId,
        $or: [{ avatarPublicUrl: { $exists: false } }, { avatarPublicUrl: '' }, { avatarPublicUrl: null }],
      },
      { $set: { avatarPublicUrl: input.avatarPublicUrl } },
    )
  }
  const user = await findUserByClerkId(input.clerkId)
  if (!user) throw new Error('No se pudo sincronizar el perfil')
  return user
}

export async function setActiveMode(id: string, mode: AccountMode) {
  const db = await getDb()
  await usersCol(db).updateOne(
    { _id: new ObjectId(id) },
    { $set: { activeMode: mode, updatedAt: new Date() }, $addToSet: { modes: mode } },
  )
}

export async function updateUser(id: string, patch: Partial<UserDoc>) {
  const db = await getDb()
  const $set: Record<string, unknown> = { updatedAt: new Date() }
  for (const [key, value] of Object.entries(patch)) {
    if (value !== undefined) $set[key] = value
  }
  await usersCol(db).updateOne({ _id: new ObjectId(id) }, { $set })
}
