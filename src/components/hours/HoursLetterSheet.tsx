import { formatLongDate } from '@/lib/hours'
import type { PublicHoursLetter } from '@/types/hours-letter'

export function HoursLetterSheet({ letter }: { letter: PublicHoursLetter }) {
  const workDates = letter.workDates.map((d) => formatLongDate(d)).join('; ')

  return (
    <article className="print-sheet border border-ink/20 bg-[#f7ebe3] p-8 text-ink">
      <p className="text-center text-xs uppercase tracking-[0.2em] text-mute">Eduna · Servicio social</p>
      <h1 className="font-display mt-3 text-center text-3xl font-bold uppercase">
        Constancia de horas cumplidas
      </h1>
      <p className="mt-6 text-sm leading-7">
        En {letter.place}, a {formatLongDate(letter.issuedAt)}, se hace constar que{' '}
        <strong>{letter.sitterName}</strong>, matrícula <strong>{letter.studentId}</strong> de{' '}
        <strong>{letter.schoolName}</strong>, cubrió <strong>{letter.hours} hora(s)</strong> de
        servicio social de cuidado infantil con la familia de <strong>{letter.parentName}</strong>.
      </p>
      <p className="mt-4 text-sm leading-7">
        Fechas de trabajo: {workDates || 'sin fechas registradas'}.
      </p>
      <p className="mt-2 text-sm text-mute">
        Lugar y fecha de emisión: {letter.place} · {formatLongDate(letter.issuedAt)}
      </p>
      <div className="mt-16 grid gap-12 sm:grid-cols-2">
        <SignatureBlock
          role="Madre, padre o tutor"
          name={letter.parentName}
          src={letter.parentSignatureUrl}
        />
        <SignatureBlock
          role="Estudiante / sitter"
          name={letter.sitterName}
          src={letter.sitterSignatureUrl}
        />
      </div>
    </article>
  )
}

function SignatureBlock({ role, name, src }: { role: string; name: string; src?: string }) {
  return (
    <div className="text-center">
      <div className="mb-2 flex h-20 items-end justify-center border-b border-ink/40">
        {src ? <img src={src} alt={`Firma de ${name}`} className="max-h-16 max-w-[220px] object-contain" /> : null}
      </div>
      <p className="text-sm font-semibold">{name}</p>
      <p className="text-xs uppercase tracking-wide text-mute">{role}</p>
      <p className="mt-1 text-xs text-mute">Nombre y firma</p>
    </div>
  )
}
