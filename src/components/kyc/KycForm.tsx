import { useEffect, useState, type FormEvent } from 'react'
import { useRouter } from '@tanstack/react-router'
import { useServerFn } from '@tanstack/react-start'
import { submitKycFn } from '@/server/functions/kyc'
import type { PublicUser } from '@/types/user'

export function KycForm({ profile }: { profile: PublicUser }) {
  const router = useRouter()
  const submitKyc = useServerFn(submitKycFn)
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)
  const [preview, setPreview] = useState(profile.avatarPublicUrl)

  useEffect(() => {
    setPreview(profile.avatarPublicUrl)
  }, [profile.avatarPublicUrl])

  function onPickPhoto(file: File | null) {
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => setPreview(typeof reader.result === 'string' ? reader.result : undefined)
    reader.readAsDataURL(file)
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setPending(true)
    setError(null)
    try {
      await submitKyc({ data: new FormData(event.currentTarget) })
      await router.invalidate()
    } catch (err) {
      const message =
        err && typeof err === 'object' && 'message' in err ? String(err.message) : 'No se pudo guardar'
      setError(message)
    } finally {
      setPending(false)
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4 border border-ink/10 bg-peach p-6">
      <p className="text-sm text-mute">
        Actualiza tu foto, tu identificación y los datos de trabajo o escuela.
      </p>
      <p className="text-xs font-semibold tracking-wide uppercase text-mute">Foto actual</p>
      {preview ? (
        <img src={preview} alt="" className="h-24 w-24 border border-ink/10 object-cover" />
      ) : (
        <p className="text-sm">Aún no hay foto.</p>
      )}
      <label className="block text-xs font-semibold tracking-wide uppercase text-mute">
        {profile.avatarPublicUrl ? 'Actualizar foto' : 'Subir foto'}
        <input
          name="selfie"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          required={!profile.avatarPublicUrl}
          onChange={(event) => onPickPhoto(event.target.files?.[0] ?? null)}
          className="mt-1 block w-full bg-cream px-3 py-2 text-sm text-ink"
        />
      </label>
      <label className="block text-xs font-semibold tracking-wide uppercase text-mute">
        Tipo de identificación
        <select name="idKind" defaultValue="ine" className="mt-1 w-full border border-ink/10 bg-cream px-3 py-2">
          <option value="ine">INE</option>
          <option value="passport">Pasaporte</option>
        </select>
      </label>
      <label className="block text-xs font-semibold tracking-wide uppercase text-mute">
        {profile.hasIdDocument ? 'Actualizar identificación (foto o PDF)' : 'Identificación (foto o PDF)'}
        <input
          name="idDocument"
          type="file"
          accept="image/jpeg,image/png,image/webp,application/pdf"
          required={!profile.hasIdDocument}
          className="mt-1 block w-full bg-cream px-3 py-2 text-sm text-ink"
        />
        {profile.hasIdDocument ? <span className="mt-1 block normal-case tracking-normal">Ya hay un documento guardado.</span> : null}
      </label>
      <label className="block text-xs font-semibold tracking-wide uppercase text-mute">
        Ocupación
        <input name="occupation" required defaultValue={profile.occupation ?? ''} placeholder="Madre, enfermera, estudiante…" className="mt-1 w-full border border-ink/10 bg-cream px-3 py-2" />
      </label>
      <label className="block text-xs font-semibold tracking-wide uppercase text-mute">
        Lugar de trabajo o estudio
        <input name="workplace" required defaultValue={profile.workplace ?? ''} placeholder="Hospital, oficina, Escuela Normal…" className="mt-1 w-full border border-ink/10 bg-cream px-3 py-2" />
      </label>
      <label className="block text-xs font-semibold tracking-wide uppercase text-mute">
        Horario de trabajo o escuela
        <textarea name="schedule" required rows={2} defaultValue={profile.schedule ?? ''} placeholder="Lun–Vie 14:00–22:00, sábados 8:00–14:00" className="mt-1 w-full border border-ink/10 bg-cream px-3 py-2" />
      </label>
      {error ? <p className="text-sm">{error}</p> : null}
      <button type="submit" disabled={pending} className="bg-rose px-4 py-2 text-xs font-semibold uppercase">
        {pending ? 'Guardando…' : 'Guardar perfil'}
      </button>
    </form>
  )
}
