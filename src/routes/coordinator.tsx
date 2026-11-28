import { createFileRoute, redirect } from '@tanstack/react-router'
import { createServerFn } from '@tanstack/react-start'
import { readSession } from '@/lib/session'
import { coordinatorDashboardFn } from '@/server/functions/coordinator'

const requireCoordinatorFn = createServerFn({ method: 'GET' }).handler(async () => {
  const session = await readSession()
  if (!session) throw redirect({ to: '/sign-in' })
  if (session.role !== 'coordinator') throw redirect({ to: '/' })
  return session
})

export const Route = createFileRoute('/coordinator')({
  beforeLoad: () => requireCoordinatorFn(),
  loader: () => coordinatorDashboardFn(),
  component: CoordinatorPage,
})

function CoordinatorPage() {
  const data = Route.useLoaderData()
  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <h1 className="font-display text-2xl font-bold tracking-wide uppercase">
        Coordinación
      </h1>
      <p className="mt-2 text-sm text-mute">
        Portal institucional de Escuelas Normales: solo lectura, horas de
        Servicio Social (480). No es el flujo de madres/sitters.
      </p>
      <ul className="mt-6 space-y-3">
        {data.sitters.map((s) => (
          <li key={s.studentId} className="border border-ink/10 bg-sage p-4">
            <p className="font-semibold">{s.name}</p>
            <p className="text-sm text-mute">
              {s.studentId} · {s.hoursCompleted}/{s.hoursTarget} h
            </p>
          </li>
        ))}
      </ul>
    </main>
  )
}
