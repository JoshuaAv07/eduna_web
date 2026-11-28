import { useState } from 'react'
import { Link, useRouter } from '@tanstack/react-router'
import { useServerFn } from '@tanstack/react-start'
import { claimLetterFn } from '@/server/functions/hours-letters'
import type { PublicHoursLetter } from '@/types/hours-letter'

export function ClaimHoursLetter({ letters }: { letters: PublicHoursLetter[] }) {
  const router = useRouter()
  const claim = useServerFn(claimLetterFn)
  const [error, setError] = useState<string | null>(null)

  async function onClaim(letterId: string) {
    setError(null)
    try {
      await claim({ data: { letterId } })
      await router.invalidate()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo reclamar la carta')
    }
  }

  return (
    <section className="mt-10 border border-ink/10 bg-lilac/40 p-5">
      <h2 className="font-display text-lg font-bold uppercase">Reclamar carta de horas cumplidas</h2>
      <p className="mt-2 text-sm text-mute">
        Cuando un padre emite tu constancia, reclámala aquí y entrégala firmada en tu escuela.
      </p>
      {error ? <p className="mt-2 text-sm">{error}</p> : null}
      {letters.length === 0 ? (
        <p className="mt-3 text-sm">Todavía no hay cartas emitidas a tu nombre.</p>
      ) : (
        <ul className="mt-4 space-y-3">
          {letters.map((letter) => (
            <li key={letter.id} className="flex flex-wrap items-center justify-between gap-3 bg-paper/70 px-4 py-3">
              <p className="text-sm">
                {letter.parentName} · {letter.hours} h · {letter.place}
              </p>
              <div className="flex gap-2">
                {letter.status === 'issued' ? (
                  <button
                    type="button"
                    className="bg-rose px-3 py-1.5 text-xs font-semibold uppercase"
                    onClick={() => void onClaim(letter.id)}
                  >
                    Reclamar carta
                  </button>
                ) : (
                  <span className="text-xs uppercase text-mute">Reclamada</span>
                )}
                <Link
                  to="/carta/$letterId"
                  params={{ letterId: letter.id }}
                  className="bg-sage px-3 py-1.5 text-xs font-semibold uppercase"
                >
                  Ver / imprimir
                </Link>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
