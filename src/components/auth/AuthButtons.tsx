import { Suspense } from 'react'
import { Show, SignInButton, SignUpButton, UserButton } from '@clerk/tanstack-react-start'

export function AuthButtons() {
  return (
    <Suspense>
      <div className="flex items-center gap-2">
        <Show when="signed-out">
          <SignInButton>
            <button
              type="button"
              className="border border-ink/15 px-3 py-1.5 text-xs font-semibold tracking-wide text-ink"
            >
              Entrar
            </button>
          </SignInButton>
          <SignUpButton forceRedirectUrl="/kyc" fallbackRedirectUrl="/kyc">
            <button
              type="button"
              className="bg-rose px-3 py-1.5 text-xs font-semibold tracking-wide text-ink"
            >
              Crear cuenta
            </button>
          </SignUpButton>
        </Show>
        <Show when="signed-in">
          <UserButton />
        </Show>
      </div>
    </Suspense>
  )
}
