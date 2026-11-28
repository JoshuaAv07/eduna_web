import { Suspense } from 'react'
import { SignUp } from '@clerk/tanstack-react-start'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/sign-up/$')({
  component: Page,
})

function Page() {
  return (
    <div className="flex min-h-[70vh] items-center justify-center bg-cream">
      <Suspense>
        <SignUp forceRedirectUrl="/kyc" fallbackRedirectUrl="/kyc" />
      </Suspense>
    </div>
  )
}
