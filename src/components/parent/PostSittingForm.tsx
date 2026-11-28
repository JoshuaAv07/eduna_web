import { useState } from 'react'
import { useRouter } from '@tanstack/react-router'
import { useServerFn } from '@tanstack/react-start'
import { postSittingFn } from '@/server/functions/sittings'

const CDMX = { lng: -99.1332, lat: 19.4326 }

export function PostSittingForm() {
  const router = useRouter()
  const postSitting = useServerFn(postSittingFn)
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  async function onSubmit(form: FormData) {
    setPending(true)
    setError(null)
    try {
      await postSitting({
        data: {
          address: String(form.get('address') ?? ''),
          startAt: new Date(String(form.get('startAt') ?? '')).toISOString(),
          childrenCount: Number(form.get('childrenCount') ?? 1),
          notes: String(form.get('notes') ?? ''),
          lng: Number(form.get('lng') || CDMX.lng),
          lat: Number(form.get('lat') || CDMX.lat),
        },
      })
      await router.invalidate()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo publicar')
    } finally {
      setPending(false)
    }
  }

  return (
    <form action={onSubmit} className="space-y-3 border border-ink/10 bg-peach p-5">
      <h2 className="font-display text-lg font-bold uppercase">Publicar sitting</h2>
      <label className="block text-xs font-semibold tracking-wide uppercase text-mute">
        Dirección
        <input name="address" required className="mt-1 w-full border border-ink/10 bg-cream px-3 py-2" />
      </label>
      <label className="block text-xs font-semibold tracking-wide uppercase text-mute">
        Fecha y hora
        <input name="startAt" type="datetime-local" required className="mt-1 w-full border border-ink/10 bg-cream px-3 py-2" />
      </label>
      <label className="block text-xs font-semibold tracking-wide uppercase text-mute">
        Niños
        <input name="childrenCount" type="number" min={1} max={6} defaultValue={1} className="mt-1 w-full border border-ink/10 bg-cream px-3 py-2" />
      </label>
      <label className="block text-xs font-semibold tracking-wide uppercase text-mute">
        Notas
        <textarea name="notes" rows={3} className="mt-1 w-full border border-ink/10 bg-cream px-3 py-2" />
      </label>
      <input type="hidden" name="lng" defaultValue={CDMX.lng} />
      <input type="hidden" name="lat" defaultValue={CDMX.lat} />
      {error ? <p className="text-sm text-ink">{error}</p> : null}
      <button type="submit" disabled={pending} className="bg-rose px-4 py-2 text-xs font-semibold uppercase">
        {pending ? 'Publicando…' : 'Publicar'}
      </button>
    </form>
  )
}
