import { createFileRoute, redirect } from '@tanstack/react-router'
import { createServerFn } from '@tanstack/react-start'
import { readSession } from '@/lib/session'
import { FindSittings } from '@/components/sitter/FindSittings'
import { openSittingsFn } from '@/server/functions/sittings'

const requireUserFn = createServerFn({ method: 'GET' }).handler(async () => {
  const session = await readSession()
  if (!session) throw redirect({ to: '/sign-in' })
  return session
})

export const Route = createFileRoute('/sitter')({
  beforeLoad: () => requireUserFn(),
  loader: () => openSittingsFn(),
  component: SitterPage,
})

function SitterPage() {
  const sittings = Route.useLoaderData()
  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <h1 className="font-display text-2xl font-bold uppercase">Sittings abiertos</h1>
      <p className="mt-2 mb-6 text-sm text-mute">
        Toma un sitting. El PIN de llegada se genera al aceptarlo.
      </p>
      <FindSittings sittings={sittings} />
    </main>
  )
}
