import { randomInt, timingSafeEqual } from 'node:crypto'

export function createBookingPin() {
  return randomInt(0, 10_000).toString().padStart(4, '0')
}

export function pinsMatch(input: string, expected: string) {
  const a = Buffer.from(input.padStart(4, '0'))
  const b = Buffer.from(expected.padStart(4, '0'))
  if (a.length !== b.length) return false
  return timingSafeEqual(a, b)
}
