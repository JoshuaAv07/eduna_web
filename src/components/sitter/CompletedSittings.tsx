import { formatHourSlot } from '@/lib/hours'
import type { PublicSitting } from '@/types/sitting'

export function CompletedSittings({ sittings }: { sittings: PublicSitting[] }) {
  return (
    <section className="mt-10">
      <h2 className="font-display mb-3 text-lg font-bold uppercase">Sittings completados</h2>
      {sittings.length === 0 ? (
        <p className="text-sm text-mute">Aún no cierras ningún sitting.</p>
      ) : (
        <ul className="grid items-stretch gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {sittings.map((sitting) => (
            <li key={sitting.id} className="flex h-full min-h-[11rem] flex-col border border-ink/10 bg-paper p-4">
              <p className="font-display line-clamp-2 text-lg font-bold uppercase">{sitting.address}</p>
              <p className="text-sm text-mute">
                {formatHourSlot(sitting.startAt, sitting.hours)} · {sitting.hours} h
                {sitting.parentName ? ` · ${sitting.parentName}` : ''}
              </p>
              <p className="mt-1 line-clamp-2 min-h-[2.5rem] text-sm">{sitting.notes || ' '}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
