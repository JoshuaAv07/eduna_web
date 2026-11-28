import { createFileRoute, redirect } from '@tanstack/react-router'
import { KycForm } from '@/components/kyc/KycForm'
import { requireUserFn } from '@/server/functions/gate'
import { profileFn } from '@/server/functions/auth'

export const Route = createFileRoute('/kyc')({
  beforeLoad: async () => {
    const session = await requireUserFn()
    if (session.kycStatus === 'verified') throw redirect({ to: '/parent' })
  },
  loader: () => profileFn(),
  component: KycPage,
})

function KycPage() {
  const profile = Route.useLoaderData()
  return (
    <main className="mx-auto max-w-lg px-6 py-10">
      <h1 className="font-display mb-2 text-2xl font-bold uppercase">Verifica tu identidad</h1>
      <KycForm profile={profile} />
    </main>
  )
}
