import { DEFAULT_PLACE } from './place.ts'

export const SLOT_HOURS = [7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21]

function pad(n: number) {
  return String(n).padStart(2, '0')
}

function partsInTz(date: Date) {
  const bag = new Intl.DateTimeFormat('en-US', {
    timeZone: DEFAULT_PLACE.tz,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date)
  const get = (type: string) => Number(bag.find((p) => p.type === type)?.value)
  return {
    year: get('year'),
    month: get('month'),
    day: get('day'),
    hour: get('hour'),
    minute: get('minute'),
  }
}

export function atPlaceHour(ymd: string, hour: number) {
  const [year, month, day] = ymd.split('-').map(Number)
  let utc = Date.UTC(year, month - 1, day, hour + 6)
  for (let i = 0; i < 4; i++) {
    const local = partsInTz(new Date(utc))
    const got = Date.UTC(local.year, local.month - 1, local.day, local.hour, local.minute)
    const want = Date.UTC(year, month - 1, day, hour, 0)
    utc += want - got
  }
  return new Date(utc)
}

export function formatHourSlot(startAt: string, hours = 1) {
  const start = new Date(startAt)
  const end = new Date(start.getTime() + hours * 36e5)
  const day = new Intl.DateTimeFormat('es-MX', {
    timeZone: DEFAULT_PLACE.tz,
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  }).format(start)
  const clock = (value: Date) =>
    new Intl.DateTimeFormat('es-MX', {
      timeZone: DEFAULT_PLACE.tz,
      hour: 'numeric',
      minute: '2-digit',
      hourCycle: 'h23',
    }).format(value)
  return `${day} · ${clock(start)} – ${clock(end)}`
}

export function formatLongDate(value: string | Date) {
  return new Intl.DateTimeFormat('es-MX', {
    timeZone: DEFAULT_PLACE.tz,
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(typeof value === 'string' ? new Date(value) : value)
}

export function ymdInPlace(daysFromNow = 0) {
  const next = partsInTz(new Date(Date.now() + daysFromNow * 864e5))
  return `${next.year}-${pad(next.month)}-${pad(next.day)}`
}
