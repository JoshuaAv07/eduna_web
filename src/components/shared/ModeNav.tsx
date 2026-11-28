import { Link } from '@tanstack/react-router'

export function ModeNav() {
  return (
    <nav className="flex items-center gap-1 text-xs font-semibold tracking-wide uppercase">
      <Link to="/parent" className="px-2 py-1 text-ink/80 hover:text-ink">
        Madre
      </Link>
      <Link to="/sitter" className="px-2 py-1 text-ink/80 hover:text-ink">
        Sitter
      </Link>
      <Link to="/kyc" className="px-2 py-1 text-ink/80 hover:text-ink">
        Perfil
      </Link>
    </nav>
  )
}
