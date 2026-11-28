import { formatHourSlot } from '@/lib/hours'
import type { PublicSitting } from '@/types/sitting'

export function CompletedSittings({ sittings }: { sittings: PublicSitting[] }) {
  return (
    <section className="mt-10">
      <h2 className="font-display mb-3 text-lg font-bold uppercase">Sittings completados</h2>
      {sittings.length === 0 ? (
        <p className="text-sm text-mute">Aún no cierras ningún sitting.</p>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {sittings.map((sitting) => (
            <li key={sitting.id} className="border border-ink/10 bg-paper p-4">
              <p className="font-display text-lg font-bold uppercase">{sitting.address}</p>
              <p className="text-sm text-mute">
                {formatHourSlot(sitting.startAt, sitting.hours)} · {sitting.hours} h
                {sitting.parentName ? ` · ${sitting.parentName}` : ''}
              </p>
              {sitting.notes ? <p className="mt-1 text-sm">{sitting.notes}</p> : null}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
