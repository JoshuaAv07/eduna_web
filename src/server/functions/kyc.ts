import { createServerFn } from '@tanstack/react-start'
import { clerkClient } from '@clerk/tanstack-react-start/server'
import { packFormFile, unpackFile } from '@/lib/form-file'
import { assertUpload, kycMetaSchema } from '@/lib/validators/kyc'
import { requireSession } from '@/lib/session'
import { displayAvatarUrl, storeUpload } from '@/lib/storage'
import type { KycRecord } from '@/types/kyc'
import { findUserById, toPublicUser, updateUser } from '@/server/db/repositories/users'

export const submitKycFn = createServerFn({ method: 'POST' })
  .validator(async (input: unknown) => {
    if (!(input instanceof FormData)) throw new Error('Se esperaba FormData')
    const meta = kycMetaSchema.parse({
      idKind: input.get('idKind'),
      occupation: input.get('occupation'),
      workplace: input.get('workplace'),
      schedule: input.get('schedule'),
    })
    return {
      ...meta,
      selfie: await packFormFile(input, 'selfie'),
      idDocument: await packFormFile(input, 'idDocument'),
    }
  })
  .handler(async ({ data }) => {
    const session = await requireSession()
    if (session.role !== 'user') throw new Error('No autorizado')
    const user = await findUserById(session.userId)
    if (!user) throw new Error('Usuario no encontrado')
    const selfie = data.selfie ? unpackFile(data.selfie) : null
    const idDoc = data.idDocument ? unpackFile(data.idDocument) : null
    if (!user.avatarPublicUrl && !selfie) throw new Error('Sube una foto tuya')
    if (user.kyc.status !== 'verified' && !user.kyc.idPrivatePath && !idDoc) {
      throw new Error('Sube tu identificación')
    }
    if (selfie) assertUpload(selfie, 'photo')
    if (idDoc) assertUpload(idDoc, 'id')

    let avatarUrl = user.avatarPublicUrl
    if (selfie) {
      const stored = await storeUpload({ ownerId: session.userId, folder: 'avatars', access: 'public', ...selfie })
      avatarUrl = stored.url
      try {
        await clerkClient().users.updateUserProfileImage(session.clerkId, {
          file: new Blob([new Uint8Array(selfie.bytes)], { type: selfie.contentType }),
        })
      } catch {
        // Mongo copy is enough if Clerk image update fails
      }
    }

    const kyc: KycRecord = {
      status: user.kyc.idPrivatePath || idDoc ? 'verified' : user.kyc.status,
      idKind: data.idKind,
      selfiePublicUrl: avatarUrl,
      idPrivatePath: user.kyc.idPrivatePath,
      idPrivateUrl: user.kyc.idPrivateUrl,
      submittedAt: user.kyc.submittedAt,
      verifiedAt: user.kyc.verifiedAt,
    }
    if (idDoc) {
      const stored = await storeUpload({ ownerId: session.userId, folder: 'kyc', access: 'private', ...idDoc })
      kyc.idPrivatePath = stored.path
      kyc.idPrivateUrl = stored.url
      kyc.submittedAt = new Date()
      kyc.status = 'verified'
      kyc.verifiedAt = new Date()
    }

    await updateUser(session.userId, {
      avatarPublicUrl: avatarUrl,
      occupation: data.occupation,
      workplace: data.workplace,
      schedule: data.schedule,
      kyc,
    })
    const next = await findUserById(session.userId)
    if (!next) throw new Error('Usuario no encontrado')
    const publicUser = toPublicUser(next)
    return { ...publicUser, avatarPublicUrl: await displayAvatarUrl(next.avatarPublicUrl) }
  })
