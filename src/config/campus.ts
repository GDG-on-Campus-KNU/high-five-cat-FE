// FE·BE가 같은 GeoJSON 파일(shared/)을 사용한다.
import boundaryRaw from '@shared/campus_boundary.geojson?raw'
import zonesRaw from '@shared/zones.geojson?raw'
import { distanceToPolygonEdgeM, pointInPolygon, polygonsFromGeoJson } from '../geo/polygon'
import type { LatLng } from '../geo/types'

export const CAMPUS_BUFFER_M = 25 // BE(app/config.py)와 동일하게 유지
export const MAX_ACCURACY_M = 10 // BE: accuracy 10m 초과면 GPS_INACCURATE
export const SIGHTING_TTL_MS = 60 * 60 * 1000

const campusPolygons = polygonsFromGeoJson(JSON.parse(boundaryRaw))
if (campusPolygons.length !== 1) throw new Error('campus_boundary.geojson에는 Polygon이 1개 있어야 합니다')
export const campusPolygon = campusPolygons[0]

export interface ZoneFeature {
  type: 'Feature'
  properties: { zone_id: string; name: string; pin_px?: [number, number] }
  geometry: { type: 'Polygon'; coordinates: [number, number][][] }
}
export const zoneFeatures: ZoneFeature[] = JSON.parse(zonesRaw).features

/**
 * UX용 캠퍼스 판정 (최종 판단은 BE).
 * BE와 같은 25m 여유를 둬서 "FE는 막는데 BE는 통과"하는 경계 불일치를 줄인다.
 */
export function isOnCampus(p: LatLng): boolean {
  return pointInPolygon(p, campusPolygon) || distanceToPolygonEdgeM(p, campusPolygon) <= CAMPUS_BUFFER_M
}
