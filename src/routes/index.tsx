import { Suspense } from 'react'
import { Link, createFileRoute } from '@tanstack/react-router'
import { Show, SignInButton, SignUpButton } from '@clerk/tanstack-react-start'
import { SittingCard } from '@/components/sitter/SittingCard'
import { openSittingsFn } from '@/server/functions/sittings'

export const Route = createFileRoute('/')({
  loader: () => openSittingsFn(),
  component: Home,
})

function Home() {
  const sittings = Route.useLoaderData()
  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <section className="border border-ink/10 bg-peach p-8 text-ink">
        <p className="mb-3 text-xs font-semibold tracking-[0.1em] text-mute uppercase">
          Cuidado bajo demanda
        </p>
        <h1 className="font-display max-w-[18ch] text-4xl font-bold tracking-wide uppercase">
          Publica un sitting o tómala cerca
        </h1>
        <p className="mt-4 max-w-md text-sm text-mute">
          Para mamás que trabajan fuera del horario escolar o que necesitan
          apoyo en una cita, urgencia o turno. Las sitters toman esas horas.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Suspense>
            <Show when="signed-out">
              <SignInButton />
              <SignUpButton />
            </Show>
            <Show when="signed-in">
              <Link to="/parent" className="bg-rose px-4 py-2 text-xs font-semibold uppercase">
                Publicar sitting
              </Link>
              <Link to="/sitter" className="border border-ink/15 px-4 py-2 text-xs font-semibold uppercase">
                Buscar sittings
              </Link>
            </Show>
          </Suspense>
        </div>
      </section>
      <section className="mt-10">
        <h2 className="font-display mb-4 text-lg font-bold uppercase">
          Sittings disponibles ({sittings.length})
        </h2>
        {sittings.length === 0 ? (
          <p className="text-sm text-mute">No hay sittings abiertos por ahora.</p>
        ) : (
          <ul className="grid items-stretch gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {sittings.map((sitting) => (
              <li key={sitting.id} className="h-full">
                <SittingCard sitting={sitting} canClaim={false} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  )
}
