import { createServerFn } from '@tanstack/react-start'
import { modeSchema } from '@/lib/validators/sitter'
import { requireSession } from '@/lib/session'
import { genderAllowed, getLaunchFlags } from '@/server/db/repositories/flags'
import { findSitterByUser } from '@/server/db/repositories/sitters'
import { findUserById, setActiveMode, toPublicUser } from '@/server/db/repositories/users'

export const switchModeFn = createServerFn({ method: 'POST' })
  .validator(modeSchema)
  .handler(async ({ data }) => {
    const session = await requireSession()
    if (session.role !== 'user') throw new Error('No autorizado')
    const user = await findUserById(session.userId)
    if (!user) throw new Error('Usuario no encontrado')
    if (user.kyc.status !== 'verified') {
      throw new Error('Verifica tu identidad antes de usar la plataforma')
    }
    if (data.mode === 'sitter') {
      const flags = await getLaunchFlags()
      if (!user.gender || !genderAllowed(user.gender, flags)) {
        throw new Error('El lanzamiento actual solo admite niñeras mujeres')
      }
      const sitter = await findSitterByUser(user._id.toHexString())
      if (!sitter?.enrollmentVerified) {
        throw new Error('Completa tu alta en Escuela Normal para modo Sitter')
      }
    }
    await setActiveMode(user._id.toHexString(), data.mode)
    const next = await findUserById(session.userId)
    return toPublicUser(next!)
  })
