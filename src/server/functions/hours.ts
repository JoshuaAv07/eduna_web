import { createServerFn } from '@tanstack/react-start'
import { requireSession } from '@/lib/session'
import { ledgerForSitter } from '@/server/db/repositories/hours'
import { findSitterByUser } from '@/server/db/repositories/sitters'

export const myHoursFn = createServerFn({ method: 'GET' }).handler(async () => {
  const session = await requireSession()
  const sitter = await findSitterByUser(session.userId)
  if (!sitter) throw new Error('Aún no hay perfil de sitter')
  const ledger = await ledgerForSitter(sitter._id.toHexString())
  return {
    hoursCompleted: sitter.hoursCompleted,
    hoursTarget: sitter.hoursTarget,
    remaining: sitter.hoursTarget - sitter.hoursCompleted,
    entries: ledger.map((e) => ({
      id: e._id.toHexString(),
      hours: e.hours,
      note: e.note,
      createdAt: e.createdAt.toISOString(),
    })),
  }
})