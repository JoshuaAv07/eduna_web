import { Suspense } from 'react'
import { Link, createFileRoute } from '@tanstack/react-router'
import { Show, SignInButton, SignUpButton } from '@clerk/tanstack-react-start'

export const Route = createFileRoute('/')({ component: Home })

function Home() {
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
          Las madres publican el cuidado que necesitan. Las sitters encuentran
          esos avisos cerca de ellas.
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
    </main>
  )
}
