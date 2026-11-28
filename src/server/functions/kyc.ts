import { createServerFn } from '@tanstack/react-start'
import { assertUpload, kycMetaSchema } from '@/lib/validators/kyc'
import { requireSession } from '@/lib/session'
import { storeUpload } from '@/lib/storage'
import { findUserById, toPublicUser, updateUser } from '@/server/db/repositories/users'

async function fileFromForm(form: FormData, key: string, required: boolean) {
  const value = form.get(key)
  if (!(value instanceof File) || value.size < 1) {
    if (!required) return null
    throw new Error(`Falta el archivo ${key}`)
  }
  return {
    filename: value.name,
    contentType: value.type || 'application/octet-stream',
    bytes: Buffer.from(await value.arrayBuffer()),
  }
}

export const submitKycFn = createServerFn({ method: 'POST' })
  .validator((input: unknown) => {
    if (!(input instanceof FormData)) throw new Error('Se esperaba FormData')
    const meta = kycMetaSchema.parse({ idKind: input.get('idKind') })
    return { form: input, meta }
  })
  .handler(async ({ data }) => {
    const session = await requireSession()
    if (session.role !== 'user') throw new Error('No autorizado')
    const user = await findUserById(session.userId)
    if (!user) throw new Error('Usuario no encontrado')
    const needsSelfie = !user.avatarPublicUrl
    const selfie = await fileFromForm(data.form, 'selfie', needsSelfie)
    const idDoc = await fileFromForm(data.form, 'idDocument', true)
    if (!idDoc) throw new Error('Falta la identificación')
    assertUpload(idDoc, 'id')
    if (selfie) assertUpload(selfie, 'photo')

    const privateId = await storeUpload({
      ownerId: session.userId,
      folder: 'kyc',
      access: 'private',
      ...idDoc,
    })
    let avatarUrl = user.avatarPublicUrl
    if (selfie) {
      const publicAvatar = await storeUpload({
        ownerId: session.userId,
        folder: 'avatars',
        access: 'public',
        ...selfie,
      })
      avatarUrl = publicAvatar.url
    }

    const now = new Date()
    await updateUser(session.userId, {
      avatarPublicUrl: avatarUrl,
      kyc: {
        status: 'verified',
        selfiePublicUrl: avatarUrl,
        idKind: data.meta.idKind,
        idPrivatePath: privateId.path,
        idPrivateUrl: privateId.url,
        submittedAt: now,
        verifiedAt: now,
      },
    })
    const next = await findUserById(session.userId)
    if (!next) throw new Error('Usuario no encontrado')
    return toPublicUser(next)
  })
