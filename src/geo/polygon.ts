import { makeLocalPlane } from './local'
import type { LatLng } from './types'

type Ring = [number, number][] // GeoJSON [lng, lat]
export type PolygonCoords = Ring[] // [outer, ...holes]

interface GeoJsonInput {
  type: string
  features?: { geometry: { type: string; coordinates: unknown } }[]
  geometry?: { type: string; coordinates: unknown }
  coordinates?: unknown
}

/** FeatureCollection / Feature / Polygon 어느 형태든 Polygon 좌표만 뽑는다. */
export function polygonsFromGeoJson(gj: GeoJsonInput): PolygonCoords[] {
  const geoms =
    gj.type === 'FeatureCollection'
      ? gj.features!.map((f) => f.geometry)
      : gj.type === 'Feature'
        ? [gj.geometry!]
        : [gj as { type: string; coordinates: unknown }]
  return geoms.flatMap((g) =>
    g.type === 'Polygon'
      ? [g.coordinates as PolygonCoords]
      : g.type === 'MultiPolygon'
        ? (g.coordinates as PolygonCoords[])
        : [],
  )
}

function inRing(x: number, y: number, ring: Ring): boolean {
  let inside = false
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i]
    const [xj, yj] = ring[j]
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside
  }
  return inside
}

/** Ray casting point-in-polygon (구멍 지원) */
export function pointInPolygon(p: LatLng, poly: PolygonCoords): boolean {
  const [outer, ...holes] = poly
  return inRing(p.lng, p.lat, outer) && !holes.some((h) => inRing(p.lng, p.lat, h))
}

/** 점에서 폴리곤 경계까지의 최소 거리(m) */
export function distanceToPolygonEdgeM(p: LatLng, poly: PolygonCoords): number {
  const plane = makeLocalPlane(p)
  let best = Infinity
  for (const ring of poly) {
    for (let i = 0; i < ring.length - 1; i++) {
      const a = plane.toMeters({ lng: ring[i][0], lat: ring[i][1] })
      const b = plane.toMeters({ lng: ring[i + 1][0], lat: ring[i + 1][1] })
      best = Math.min(best, distPointSegment(0, 0, a.x, a.y, b.x, b.y))
    }
  }
  return best
}

function distPointSegment(px: number, py: number, ax: number, ay: number, bx: number, by: number) {
  const dx = bx - ax
  const dy = by - ay
  const len2 = dx * dx + dy * dy
  const t = len2 === 0 ? 0 : Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / len2))
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy))
}

/** 폴리곤 꼭짓점 평균 (구역 핀 기본 위치용; 볼록한 구역이면 충분) */
export function ringCenter(poly: PolygonCoords): LatLng {
  const ring = poly[0].slice(0, -1)
  return {
    lng: ring.reduce((s, c) => s + c[0], 0) / ring.length,
    lat: ring.reduce((s, c) => s + c[1], 0) / ring.length,
  }
}
