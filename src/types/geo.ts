export type GeoPoint = {
  type: 'Point'
  coordinates: [number, number]
}

export function point(lng: number, lat: number): GeoPoint {
  return { type: 'Point', coordinates: [lng, lat] }
}
