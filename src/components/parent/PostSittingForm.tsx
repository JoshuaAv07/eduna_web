import { useState } from 'react'
import { useRouter } from '@tanstack/react-router'
import { useServerFn } from '@tanstack/react-start'
import { postSittingFn } from '@/server/functions/sittings'
import { SLOT_HOURS, ymdInPlace } from '@/lib/hours'
import { DEFAULT_PLACE } from '@/lib/place'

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
          date: String(form.get('date') ?? ''),
          startHour: Number(form.get('startHour') ?? 9),
          durationHours: Number(form.get('durationHours') ?? 1),
          childrenCount: Number(form.get('childrenCount') ?? 1),
          notes: String(form.get('notes') ?? ''),
          lng: Number(form.get('lng') || DEFAULT_PLACE.lng),
          lat: Number(form.get('lat') || DEFAULT_PLACE.lat),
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
      <p className="text-sm text-mute">Horas completas (9:00, 10:00…). Cada hora se puede liberar aparte.</p>
      <label className="block text-xs font-semibold tracking-wide uppercase text-mute">
        Dirección
        <input name="address" required className="mt-1 w-full border border-ink/10 bg-cream px-3 py-2" />
      </label>
      <label className="block text-xs font-semibold tracking-wide uppercase text-mute">
        Fecha
        <input name="date" type="date" required defaultValue={ymdInPlace(1)} className="mt-1 w-full border border-ink/10 bg-cream px-3 py-2" />
      </label>
      <div className="grid grid-cols-2 gap-3">
        <label className="block text-xs font-semibold tracking-wide uppercase text-mute">
          Desde
          <select name="startHour" defaultValue={9} className="mt-1 w-full border border-ink/10 bg-cream px-3 py-2">
            {SLOT_HOURS.map((hour) => (
              <option key={hour} value={hour}>
                {hour}:00
              </option>
            ))}
          </select>
        </label>
        <label className="block text-xs font-semibold tracking-wide uppercase text-mute">
          Horas
          <select name="durationHours" defaultValue={1} className="mt-1 w-full border border-ink/10 bg-cream px-3 py-2">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <option key={n} value={n}>
                {n} {n === 1 ? 'hora' : 'horas'}
              </option>
            ))}
          </select>
        </label>
      </div>
      <label className="block text-xs font-semibold tracking-wide uppercase text-mute">
        Niños
        <input name="childrenCount" type="number" min={1} max={6} defaultValue={1} className="mt-1 w-full border border-ink/10 bg-cream px-3 py-2" />
      </label>
      <label className="block text-xs font-semibold tracking-wide uppercase text-mute">
        Notas
        <textarea
          name="notes"
          rows={3}
          placeholder="Ej. turno de trabajo, cita médica, urgencia familiar"
          className="mt-1 w-full border border-ink/10 bg-cream px-3 py-2"
        />
      </label>
      <input type="hidden" name="lng" defaultValue={DEFAULT_PLACE.lng} />
      <input type="hidden" name="lat" defaultValue={DEFAULT_PLACE.lat} />
      {error ? <p className="text-sm text-ink">{error}</p> : null}
      <button type="submit" disabled={pending} className="bg-rose px-4 py-2 text-xs font-semibold uppercase">
        {pending ? 'Publicando…' : 'Publicar'}
      </button>
    </form>
  )
}
