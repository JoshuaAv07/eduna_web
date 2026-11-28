import { useState } from 'react'
import { useServerFn } from '@tanstack/react-start'
import { findSittingsFn } from '@/server/functions/sittings'
import { SittingCard } from '@/components/sitter/SittingCard'
import type { PublicSitting } from '@/types/sitting'

const CDMX = { lng: -99.1332, lat: 19.4326 }

export function FindSittings() {
  const findSittings = useServerFn(findSittingsFn)
  const [rows, setRows] = useState<PublicSitting[]>([])
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  async function search(lng: number, lat: number) {
    setPending(true)
    setError(null)
    try {
      setRows(await findSittings({ data: { lng, lat } }))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo buscar')
    } finally {
      setPending(false)
    }
  }

  function nearby() {
    if (!navigator.geolocation) {
      void search(CDMX.lng, CDMX.lat)
      return
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => void search(pos.coords.longitude, pos.coords.latitude),
      () => void search(CDMX.lng, CDMX.lat),
    )
  }

  return (
    <div className="space-y-4">
      <button type="button" onClick={nearby} disabled={pending} className="bg-rose px-4 py-2 text-xs font-semibold uppercase">
        {pending ? 'Buscando…' : 'Buscar sittings cerca'}
      </button>
      {error ? <p className="text-sm">{error}</p> : null}
      {rows.length === 0 && !pending ? (
        <p className="text-sm text-mute">No hay sittings abiertos en el área (CDMX por defecto).</p>
      ) : (
        <ul className="space-y-3">
          {rows.map((s) => (
            <li key={s.id}>
              <SittingCard sitting={s} />
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
