import { useState } from 'react'
import { useRouter } from '@tanstack/react-router'
import { useServerFn } from '@tanstack/react-start'
import { claimSittingFn } from '@/server/functions/sittings'
import { formatHourSlot } from '@/lib/hours'
import type { PublicSitting } from '@/types/sitting'

export function SittingCard({
  sitting,
  canClaim = true,
}: {
  sitting: PublicSitting
  canClaim?: boolean
}) {
  const router = useRouter()
  const claim = useServerFn(claimSittingFn)
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  async function take() {
    setPending(true)
    setError(null)
    try {
      await claim({ data: { sittingId: sitting.id } })
      await router.invalidate()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo tomar')
    } finally {
      setPending(false)
    }
  }

  return (
    <article className="flex h-full min-h-[13.5rem] flex-col border border-ink/10 bg-sage p-4">
      <p className="font-display line-clamp-2 text-lg font-bold uppercase">{sitting.address}</p>
      <p className="text-sm text-mute">
        {formatHourSlot(sitting.startAt, sitting.hours)} · {sitting.childrenCount} niños
      </p>
      <p className="mt-1 line-clamp-2 min-h-[2.5rem] text-sm">{sitting.notes || ' '}</p>
      {error ? <p className="mt-2 text-sm">{error}</p> : null}
      {canClaim ? (
        <button
          type="button"
          onClick={take}
          disabled={pending}
          className="mt-auto bg-rose px-3 py-1.5 text-xs font-semibold uppercase"
        >
          {pending ? 'Tomando…' : 'Tomar sitting'}
        </button>
      ) : (
        <span className="mt-auto block h-8" />
      )}
    </article>
  )
}
