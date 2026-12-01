// 캠퍼스 경계 (UX용 사전 판정. 구역은 BE /api/v1/area/list)
import boundaryRaw from '@shared/campus_boundary.geojson?raw'
import { distanceToPolygonEdgeM, pointInPolygon, polygonsFromGeoJson } from '../geo/polygon'
import type { LatLng } from '../geo/types'

export const CAMPUS_BUFFER_M = 25 // BE(app/config.py)와 동일하게 유지
export const MAX_ACCURACY_M = 10 // BE: accuracy 10m 초과면 GPS_INACCURATE
export const SIGHTING_TTL_MS = 60 * 60 * 1000

const campusPolygons = polygonsFromGeoJson(JSON.parse(boundaryRaw))
if (campusPolygons.length !== 1) throw new Error('campus_boundary.geojson에는 Polygon이 1개 있어야 합니다')
export const campusPolygon = campusPolygons[0]

/**
 * UX용 캠퍼스 판정 (최종 판단은 BE).
 * BE와 같은 25m 여유를 둬서 "FE는 막는데 BE는 통과"하는 경계 불일치를 줄인다.
 */
export function isOnCampus(p: LatLng): boolean {
  return pointInPolygon(p, campusPolygon) || distanceToPolygonEdgeM(p, campusPolygon) <= CAMPUS_BUFFER_M
}
