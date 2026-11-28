import { createFileRoute } from '@tanstack/react-router'
import { GenerateHoursLetter } from '@/components/parent/GenerateHoursLetter'
import { MySittings } from '@/components/parent/MySittings'
import { PostSittingForm } from '@/components/parent/PostSittingForm'
import { requireVerifiedFn } from '@/server/functions/gate'
import { parentLetterDeskFn } from '@/server/functions/hours-letters'
import { mySittingsFn } from '@/server/functions/sittings'

export const Route = createFileRoute('/parent')({
  beforeLoad: () => requireVerifiedFn(),
  loader: async () => ({
    sittings: await mySittingsFn(),
    desk: await parentLetterDeskFn(),
  }),
  component: ParentPage,
})

function ParentPage() {
  const { sittings, desk } = Route.useLoaderData()
  return (
    <main className="mx-auto max-w-6xl space-y-8 px-6 py-10">
      <div className="grid gap-8 lg:grid-cols-2">
        <PostSittingForm />
        <section>
          <h2 className="font-display mb-3 text-lg font-bold uppercase">Tus sittings</h2>
          <MySittings sittings={sittings} />
        </section>
      </div>
      <GenerateHoursLetter sitters={desk.sitters} letters={desk.letters} />
    </main>
  )
}
