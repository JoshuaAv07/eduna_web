import { createFileRoute } from '@tanstack/react-router'
import { HoursLetterSheet } from '@/components/hours/HoursLetterSheet'
import { requireVerifiedFn } from '@/server/functions/gate'
import { letterFn } from '@/server/functions/hours-letters'

export const Route = createFileRoute('/carta/$letterId')({
  beforeLoad: () => requireVerifiedFn(),
  loader: ({ params }) => letterFn({ data: { letterId: params.letterId } }),
  component: CartaPage,
})

function CartaPage() {
  const letter = Route.useLoaderData()
  return (
    <main className="mx-auto max-w-3xl px-6 py-10">
      <div className="no-print mb-6 flex items-center justify-between gap-3">
        <h1 className="font-display text-xl font-bold uppercase">Carta de horas</h1>
        <button type="button" className="bg-rose px-4 py-2 text-sm font-semibold uppercase" onClick={() => window.print()}>
          Descargar / imprimir
        </button>
      </div>
      <HoursLetterSheet letter={letter} />
    </main>
  )
}
