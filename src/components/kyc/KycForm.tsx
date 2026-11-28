import { useState } from 'react'
import { useRouter } from '@tanstack/react-router'
import { useServerFn } from '@tanstack/react-start'
import { submitKycFn } from '@/server/functions/kyc'
import type { PublicUser } from '@/types/user'

export function KycForm({ profile }: { profile: PublicUser }) {
  const router = useRouter()
  const submitKyc = useServerFn(submitKycFn)
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  async function onSubmit(form: FormData) {
    setPending(true)
    setError(null)
    try {
      await submitKyc({ data: form })
      await router.navigate({ to: '/parent' })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo guardar')
    } finally {
      setPending(false)
    }
  }

  return (
    <form action={onSubmit} className="space-y-4 border border-ink/10 bg-peach p-6">
      <p className="text-sm text-mute">
        Para publicar o tomar sittings sube tu INE o pasaporte (foto o PDF).
        {profile.needsSelfie
          ? ' También una foto tuya, porque tu cuenta aún no tiene retrato.'
          : ' Ya tienes foto de perfil; no es obligatorio volver a subirla.'}
      </p>
      {profile.avatarPublicUrl ? (
        <img src={profile.avatarPublicUrl} alt="" className="h-16 w-16 object-cover" />
      ) : null}
      {profile.needsSelfie ? (
        <label className="block text-xs font-semibold tracking-wide uppercase text-mute">
          Foto
          <input name="selfie" type="file" accept="image/jpeg,image/png,image/webp" required className="mt-1 block w-full text-sm" />
        </label>
      ) : (
        <label className="block text-xs font-semibold tracking-wide uppercase text-mute">
          Foto (opcional)
          <input name="selfie" type="file" accept="image/jpeg,image/png,image/webp" className="mt-1 block w-full text-sm" />
        </label>
      )}
      <label className="block text-xs font-semibold tracking-wide uppercase text-mute">
        Tipo de identificación
        <select name="idKind" defaultValue="ine" className="mt-1 w-full border border-ink/10 bg-cream px-3 py-2">
          <option value="ine">INE</option>
          <option value="passport">Pasaporte</option>
        </select>
      </label>
      <label className="block text-xs font-semibold tracking-wide uppercase text-mute">
        Identificación (foto o PDF)
        <input
          name="idDocument"
          type="file"
          accept="image/jpeg,image/png,image/webp,application/pdf"
          required
          className="mt-1 block w-full text-sm"
        />
      </label>
      {error ? <p className="text-sm">{error}</p> : null}
      <button type="submit" disabled={pending} className="bg-rose px-4 py-2 text-xs font-semibold uppercase">
        {pending ? 'Guardando…' : 'Continuar'}
      </button>
    </form>
  )
}
