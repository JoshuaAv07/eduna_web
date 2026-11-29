import { SittingCard } from '@/components/sitter/SittingCard'
import type { PublicSitting } from '@/types/sitting'

export function FindSittings({ sittings }: { sittings: PublicSitting[] }) {
  if (sittings.length === 0) {
    return <p className="text-sm text-mute">No hay sittings abiertos por ahora.</p>
  }
  return (
    <ul className="grid items-stretch gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {sittings.map((sitting) => (
        <li key={sitting.id} className="h-full">
          <SittingCard sitting={sitting} />
        </li>
      ))}
    </ul>
  )
}
