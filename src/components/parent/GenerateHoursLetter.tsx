import { useState } from 'react'
import { Link, useRouter } from '@tanstack/react-router'
import { useServerFn } from '@tanstack/react-start'
import { generateLetterFn } from '@/server/functions/hours-letters'
import type { PublicHoursLetter } from '@/types/hours-letter'

type SitterOption = { sitterId: string; name: string; hours: number }

export function GenerateHoursLetter({
  sitters,
  letters,
}: {
  sitters: SitterOption[]
  letters: PublicHoursLetter[]
}) {
  const router = useRouter()
  const generate = useServerFn(generateLetterFn)
  const [sitterId, setSitterId] = useState(sitters[0]?.sitterId ?? '')
  const [error, setError] = useState<string | null>(null)

  async function onGenerate() {
    setError(null)
    try {
      await generate({ data: { sitterId } })
      await router.invalidate()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo generar la carta')
    }
  }

  return (
    <section className="border border-ink/10 bg-lilac/40 p-5">
      <h2 className="font-display text-lg font-bold uppercase">Generar carta de horas de servicio social</h2>
      <p className="mt-2 text-sm text-mute">
        La carta incluye horas y fechas trabajadas, lugar y fecha de emisión, y espacios de firma.
      </p>
      {sitters.length === 0 ? (
        <p className="mt-3 text-sm">Aún no hay sittings tomados para emitir una constancia.</p>
      ) : (
        <div className="mt-4 flex flex-wrap items-end gap-3">
          <label className="text-sm">
            Sitter
            <select
              className="mt-1 block border border-ink/15 bg-paper px-3 py-2"
              value={sitterId}
              onChange={(e) => setSitterId(e.target.value)}
            >
              {sitters.map((s) => (
                <option key={s.sitterId} value={s.sitterId}>
                  {s.name} · {s.hours} h
                </option>
              ))}
            </select>
          </label>
          <button type="button" className="bg-rose px-4 py-2 text-sm font-semibold uppercase" onClick={() => void onGenerate()}>
            Generar carta
          </button>
        </div>
      )}
      {error ? <p className="mt-2 text-sm">{error}</p> : null}
      {letters.length > 0 ? (
        <ul className="mt-4 space-y-2 text-sm">
          {letters.map((letter) => (
            <li key={letter.id}>
              <Link to="/carta/$letterId" params={{ letterId: letter.id }} className="underline">
                Carta para {letter.sitterName} · {letter.hours} h · {letter.status === 'claimed' ? 'reclamada' : 'emitida'}
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  )
}
