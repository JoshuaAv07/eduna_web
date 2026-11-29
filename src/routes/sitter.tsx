import { createFileRoute } from '@tanstack/react-router'
import { ClaimHoursLetter } from '@/components/sitter/ClaimHoursLetter'
import { CompletedSittings } from '@/components/sitter/CompletedSittings'
import { FindSittings } from '@/components/sitter/FindSittings'
import { requireVerifiedFn } from '@/server/functions/gate'
import { sitterLettersFn } from '@/server/functions/hours-letters'
import { myCompletedSittingsFn, openSittingsFn } from '@/server/functions/sittings'

export const Route = createFileRoute('/sitter')({
  beforeLoad: () => requireVerifiedFn(),
  loader: async () => ({
    sittings: await openSittingsFn(),
    completed: await myCompletedSittingsFn(),
    letters: await sitterLettersFn(),
  }),
  component: SitterPage,
})

function SitterPage() {
  const { sittings, completed, letters } = Route.useLoaderData()
  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <h1 className="font-display text-2xl font-bold uppercase">Panel sitter</h1>
      <p className="mt-2 mb-6 text-sm text-mute">
        Reclama tu carta de horas, revisa sittings completados y toma horas abiertas.
      </p>
      <ClaimHoursLetter letters={letters} />
      <CompletedSittings sittings={completed} />
      <h2 className="font-display mt-10 mb-4 text-lg font-bold uppercase">Sittings abiertos</h2>
      <FindSittings sittings={sittings} />
    </main>
  )
}
