import { Suspense } from 'react'
import { SignIn } from '@clerk/tanstack-react-start'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/sign-in/$')({
  component: Page,
})

function Page() {
  return (
    <div className="flex min-h-[70vh] items-center justify-center bg-cream">
      <Suspense>
        <SignIn fallbackRedirectUrl="/kyc" />
      </Suspense>
    </div>
  )
}
