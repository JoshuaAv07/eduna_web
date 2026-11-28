import { ClerkProvider } from '@clerk/tanstack-react-start'
import {
  HeadContent,
  Link,
  Scripts,
  createRootRouteWithContext,
} from '@tanstack/react-router'
import { TanStackRouterDevtoolsPanel } from '@tanstack/react-router-devtools'
import { TanStackDevtools } from '@tanstack/react-devtools'
import { AuthButtons } from '@/components/auth/AuthButtons'
import { clerkAppearance } from '@/lib/clerk-appearance'
import { ModeNav } from '@/components/shared/ModeNav'
import TanStackQueryDevtools from '../integrations/tanstack-query/devtools'
import appCss from '../styles.css?url'
import type { QueryClient } from '@tanstack/react-query'

interface MyRouterContext {
  queryClient: QueryClient
}

export const Route = createRootRouteWithContext<MyRouterContext>()({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { title: 'Eduna' },
    ],
    links: [
      { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
      {
        rel: 'preconnect',
        href: 'https://fonts.gstatic.com',
        crossOrigin: 'anonymous',
      },
      {
        rel: 'stylesheet',
        href: 'https://fonts.googleapis.com/css2?family=Archivo:wght@400;500;600;700&family=Archivo+Condensed:wght@600;700&display=swap',
      },
      { rel: 'stylesheet', href: appCss },
    ],
  }),
  shellComponent: RootDocument,
})

function RootDocument({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <head>
        <HeadContent />
      </head>
      <body className="min-h-screen bg-cream font-sans text-ink">
        <ClerkProvider appearance={clerkAppearance}>
          <header className="border-b border-ink/10 bg-lilac text-ink">
            <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-3">
              <Link
                to="/"
                className="font-display text-lg font-bold tracking-wide uppercase"
              >
                Eduna
              </Link>
              <ModeNav />
              <AuthButtons />
            </div>
          </header>
          {children}
          <TanStackDevtools
            config={{ position: 'bottom-right' }}
            plugins={[
              { name: 'Tanstack Router', render: <TanStackRouterDevtoolsPanel /> },
              TanStackQueryDevtools,
            ]}
          />
          <Scripts />
        </ClerkProvider>
      </body>
    </html>
  )
}
