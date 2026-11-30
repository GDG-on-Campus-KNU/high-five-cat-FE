import type { LatLng } from './types'

const EARTH_RADIUS_M = 6_371_008.8
const DEG = Math.PI / 180

/** 기준 위도 근처의 로컬 평면(미터). 캠퍼스 규모(~1.5km)에서 오차 무시 가능. */
export function makeLocalPlane(origin: LatLng) {
  const ky = EARTH_RADIUS_M * DEG
  const kx = ky * Math.cos(origin.lat * DEG)
  return {
    /** x: 동쪽(+), y: 북쪽(+) [m] */
    toMeters: (p: LatLng) => ({ x: (p.lng - origin.lng) * kx, y: (p.lat - origin.lat) * ky }),
  }
}
