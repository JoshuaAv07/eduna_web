import { useState } from 'react'
import { useRouter } from '@tanstack/react-router'
import { useServerFn } from '@tanstack/react-start'
import { cancelSittingFn, releaseSittingFn } from '@/server/functions/sittings'
import { formatHourSlot } from '@/lib/hours'
import type { PublicSitting } from '@/types/sitting'

export function MySittings({ sittings }: { sittings: PublicSitting[] }) {
  const router = useRouter()
  const release = useServerFn(releaseSittingFn)
  const cancel = useServerFn(cancelSittingFn)
  const [error, setError] = useState<string | null>(null)

  async function onAction(sittingId: string, kind: 'release' | 'cancel') {
    setError(null)
    try {
      if (kind === 'release') await release({ data: { sittingId } })
      else await cancel({ data: { sittingId } })
      await router.invalidate()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo actualizar')
    }
  }

  if (sittings.length === 0) {
    return <p className="text-sm text-mute">Aún no publicas sittings.</p>
  }
  return (
    <div className="space-y-3">
      {error ? <p className="text-sm">{error}</p> : null}
      <ul className="space-y-3">
        {sittings.map((s) => (
          <li key={s.id} className="border border-ink/10 bg-sage p-4">
            <p className="font-display line-clamp-2 text-lg font-bold uppercase">{s.address}</p>
            <p className="text-sm text-mute">
              {formatHourSlot(s.startAt, s.hours)} · {s.childrenCount} niños · {s.status}
            </p>
            <p className="mt-1 line-clamp-2 min-h-[2.5rem] text-sm">{s.notes || ' '}</p>
            {s.status === 'claimed' ? (
              <button type="button" onClick={() => void onAction(s.id, 'release')} className="mt-3 bg-rose px-3 py-1.5 text-xs font-semibold uppercase">
                Liberar hora
              </button>
            ) : null}
            {s.status === 'open' ? (
              <button type="button" onClick={() => void onAction(s.id, 'cancel')} className="mt-3 border border-ink/15 px-3 py-1.5 text-xs font-semibold uppercase">
                Quitar hora
              </button>
            ) : null}
          </li>
        ))}
      </ul>
    </div>
  )
}
