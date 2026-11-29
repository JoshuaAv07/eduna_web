import { createFileRoute } from '@tanstack/react-router'
import { KycForm } from '@/components/kyc/KycForm'
import { requireUserFn } from '@/server/functions/gate'
import { profileFn } from '@/server/functions/auth'

export const Route = createFileRoute('/kyc')({
  beforeLoad: () => requireUserFn(),
  loader: () => profileFn(),
  component: KycPage,
})

function KycPage() {
  const profile = Route.useLoaderData()
  return (
    <main className="mx-auto max-w-lg px-6 py-10">
      <h1 className="font-display mb-2 text-2xl font-bold uppercase">Tu perfil</h1>
      <p className="mb-4 text-sm text-mute">Foto, identificación, firma PNG y, si eres sitter, constancia de estudios.</p>
      <KycForm profile={profile} />
    </main>
  )
}
