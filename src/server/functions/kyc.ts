import { createServerFn } from '@tanstack/react-start'
import { kycMetaSchema } from '@/lib/validators/kyc'
import { requireSession } from '@/lib/session'
import { storeUpload } from '@/lib/storage'
import { findUserById, toPublicUser, updateUser } from '@/server/db/repositories/users'

async function fileFromForm(form: FormData, key: string) {
  const value = form.get(key)
  if (!(value instanceof File) || value.size < 1) {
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
    const selfie = await fileFromForm(data.form, 'selfie')
    const idDoc = await fileFromForm(data.form, 'idDocument')
    const [publicAvatar, privateId] = await Promise.all([
      storeUpload({
        ownerId: session.userId,
        folder: 'avatars',
        access: 'public',
        ...selfie,
      }),
      storeUpload({
        ownerId: session.userId,
        folder: 'kyc',
        access: 'private',
        ...idDoc,
      }),
    ])
    await updateUser(session.userId, {
      avatarPublicUrl: publicAvatar.url,
      kyc: {
        status: 'verified',
        selfiePublicUrl: publicAvatar.url,
        idKind: data.meta.idKind,
        idPrivatePath: privateId.path,
        idPrivateUrl: privateId.url,
        submittedAt: new Date(),
        verifiedAt: new Date(),
      },
    })
    const user = await findUserById(session.userId)
    if (!user) throw new Error('Usuario no encontrado')
    return toPublicUser(user)
  })
