import { DEFAULT_PLACE } from '../src/lib/place.ts'

export const DEMO_PASSWORD = 'EdunaDemo2026!!'
export const SCHOOL_ID = '000000000000000000000001'
export const COORD_ID = '000000000000000000000002'
export const SITTING_COUNT = 50

const { lng: baseLng, lat: baseLat } = DEFAULT_PLACE

function spot(i: number) {
  return {
    lng: baseLng + ((i % 10) - 4.5) * 0.006,
    lat: baseLat + (Math.floor(i / 10) - 2) * 0.005,
  }
}

export const tester = {
  key: 'alexis',
  email: '070201alexis@gmail.com',
  first: 'Alexis',
  last: 'Prueba',
  studentId: 'ENCH-TEST-0001',
  gender: 'male' as const,
  ...spot(0),
  rate: 170,
}

export const parents = [
  { key: 'lucia', email: 'lucia.parent+clerk_test@example.com', first: 'Lucía', last: 'Hernández', ...spot(1) },
  { key: 'sofia', email: 'sofia.parent+clerk_test@example.com', first: 'Sofía', last: 'Ramírez', ...spot(2) },
  { key: 'ana', email: 'ana.parent+clerk_test@example.com', first: 'Ana', last: 'García', ...spot(3) },
] as const

export const sitters = [
  { key: 'maria', email: 'maria.sitter+clerk_test@example.com', first: 'María', last: 'López', studentId: 'ENCH-2026-0148', ...spot(4), rate: 180 },
  { key: 'valeria', email: 'valeria.sitter+clerk_test@example.com', first: 'Valeria', last: 'Cruz', studentId: 'ENCH-2026-0201', ...spot(5), rate: 160 },
  { key: 'camila', email: 'camila.sitter+clerk_test@example.com', first: 'Camila', last: 'Ortiz', studentId: 'ENCH-2026-0312', ...spot(6), rate: 200 },
  { key: 'renata', email: 'renata.sitter+clerk_test@example.com', first: 'Renata', last: 'Ibarra', studentId: 'ENCH-2026-0440', ...spot(7), rate: 150 },
] as const

export const coordinator = {
  email: 'coord.ensm+clerk_test@example.com',
  first: 'Elena',
  last: 'Morales',
}

const streets = [
  'Av. Independencia',
  'Av. Universidad',
  'Calle Libertad',
  'Av. Tecnológico',
  'Paseo Bolívar',
  'Calle Aldama',
  'Av. Cantera',
  'Perif. de la Juventud',
  'Calle 10a',
  'Av. Mirador',
]

const notes = [
  'Turno de trabajo fuera de horario escolar',
  'Horas extra en el trabajo',
  'Cita médica',
  'Consulta o tratamiento',
  'Urgencia familiar',
  'Turno nocturno',
  'Guardia laboral',
  'Junta de trabajo en horario de escuela',
]

const START_HOURS = [7, 8, 14, 16, 18, 20]

export type SittingSeed = {
  parent: string
  address: string
  dayOffset: number
  startHour: number
  kids: number
  lng: number
  lat: number
  notes: string
}

export function sittingTemplates(): SittingSeed[] {
  const parentKeys = [...parents.map((p) => p.key), tester.key]
  return Array.from({ length: SITTING_COUNT }, (_, i) => {
    const parent = i === 1 ? tester.key : parentKeys[i % parents.length]
    const at = spot(i)
    return {
      parent,
      address: `${streets[i % streets.length]} ${100 + i}, Chihuahua, Chih.`,
      dayOffset: 1 + Math.floor(i / START_HOURS.length),
      startHour: START_HOURS[i % START_HOURS.length],
      kids: (i % 3) + 1,
      lng: at.lng,
      lat: at.lat,
      notes: `[demo] ${notes[i % notes.length]}`,
    }
  })
}
