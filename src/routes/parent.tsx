import { createFileRoute } from '@tanstack/react-router'
import { requireVerifiedFn } from '@/server/functions/gate'
import { mySittingsFn } from '@/server/functions/sittings'
import { PostSittingForm } from '@/components/parent/PostSittingForm'
import { MySittings } from '@/components/parent/MySittings'

export const Route = createFileRoute('/parent')({
  beforeLoad: () => requireVerifiedFn(),
  loader: () => mySittingsFn(),
  component: ParentPage,
})

function ParentPage() {
  const sittings = Route.useLoaderData()
  return (
    <main className="mx-auto grid max-w-6xl gap-8 px-6 py-10 lg:grid-cols-2">
      <PostSittingForm />
      <section>
        <h2 className="font-display mb-3 text-lg font-bold uppercase">Tus sittings</h2>
        <MySittings sittings={sittings} />
      </section>
    </main>
  )
}
