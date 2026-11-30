import { distanceToPolygonEdgeM, pointInPolygon } from '../geo/polygon'
import type { LatLng } from '../geo/types'

/** BE 구역 (GET /api/v1/area/list) */
export interface Area {
  id: number // locationId
  name: string
  polygon: [number, number][][] // [경도, 위도]
}

/** 좌표가 속한 구역. 없으면 가장 가까운 구역 (UX 표시용, 최종 판정은 BE) */
export function campusZoneAt(areas: Area[], p: LatLng): Area | null {
  if (areas.length === 0) return null
  return (
    areas.find((a) => pointInPolygon(p, a.polygon)) ??
    areas.reduce((best, a) => (distanceToPolygonEdgeM(p, a.polygon) < distanceToPolygonEdgeM(p, best.polygon) ? a : best))
  )
}
