import type { PublicSitting } from '@/types/sitting'

export function MySittings({ sittings }: { sittings: PublicSitting[] }) {
  if (sittings.length === 0) {
    return <p className="text-sm text-mute">Aún no publicas sittings.</p>
  }
  return (
    <ul className="space-y-3">
      {sittings.map((s) => (
        <li key={s.id} className="border border-ink/10 bg-sage p-4">
          <p className="font-display text-lg font-bold uppercase">{s.address}</p>
          <p className="text-sm text-mute">
            {new Date(s.startAt).toLocaleString()} · {s.childrenCount} niños · {s.status}
          </p>
          {s.notes ? <p className="mt-1 text-sm">{s.notes}</p> : null}
        </li>
      ))}
    </ul>
  )
}
