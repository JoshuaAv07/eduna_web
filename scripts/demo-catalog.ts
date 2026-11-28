export const DEMO_PASSWORD = 'EdunaDemo2026!!'

export const SCHOOL_ID = '000000000000000000000001'
export const COORD_ID = '000000000000000000000002'

export const parents = [
  { key: 'lucia', email: 'lucia.parent+clerk_test@example.com', first: 'Lucía', last: 'Hernández', lng: -99.1332, lat: 19.4326 },
  { key: 'sofia', email: 'sofia.parent+clerk_test@example.com', first: 'Sofía', last: 'Ramírez', lng: -99.161, lat: 19.419 },
  { key: 'ana', email: 'ana.parent+clerk_test@example.com', first: 'Ana', last: 'García', lng: -99.171, lat: 19.413 },
] as const

export const sitters = [
  { key: 'maria', email: 'maria.sitter+clerk_test@example.com', first: 'María', last: 'López', studentId: 'ENSM-2026-0148', lng: -99.14, lat: 19.43, rate: 180 },
  { key: 'valeria', email: 'valeria.sitter+clerk_test@example.com', first: 'Valeria', last: 'Cruz', studentId: 'ENSM-2026-0201', lng: -99.16, lat: 19.41, rate: 160 },
  { key: 'camila', email: 'camila.sitter+clerk_test@example.com', first: 'Camila', last: 'Ortiz', studentId: 'ENSM-2026-0312', lng: -99.18, lat: 19.42, rate: 200 },
  { key: 'renata', email: 'renata.sitter+clerk_test@example.com', first: 'Renata', last: 'Ibarra', studentId: 'ENSM-2026-0440', lng: -99.15, lat: 19.39, rate: 150 },
] as const

export const coordinator = {
  email: 'coord.ensm+clerk_test@example.com',
  first: 'Elena',
  last: 'Morales',
}

export const sittingTemplates = [
  { parent: 'lucia', address: 'Av. Juárez 20, Centro, CDMX', hoursFromNow: 26, kids: 1, lng: -99.1332, lat: 19.4326, notes: '[demo] Cena de trabajo, 2 horas' },
  { parent: 'lucia', address: 'República de Cuba 12, Centro', hoursFromNow: 50, kids: 2, lng: -99.135, lat: 19.436, notes: '[demo] Tarde completa' },
  { parent: 'sofia', address: 'Álvaro Obregón 90, Roma Norte', hoursFromNow: 30, kids: 1, lng: -99.161, lat: 19.419, notes: '[demo] Cita médica' },
  { parent: 'sofia', address: 'Orizaba 45, Roma Norte', hoursFromNow: 72, kids: 2, lng: -99.158, lat: 19.418, notes: '[demo] Fin de semana' },
  { parent: 'ana', address: 'Tamaulipas 66, Condesa', hoursFromNow: 28, kids: 1, lng: -99.171, lat: 19.413, notes: '[demo] Junta escolar' },
  { parent: 'ana', address: 'Amsterdam 14, Condesa', hoursFromNow: 96, kids: 3, lng: -99.173, lat: 19.411, notes: '[demo] Noche de cine' },
] as const
