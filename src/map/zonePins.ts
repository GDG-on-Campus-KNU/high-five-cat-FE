import { zoneFeatures } from '../config/campus'
import { ringCenter } from '../geo/polygon'
import type { Pixel } from '../geo/types'
import { projection } from './projection'

/**
 * zone_id → SVG 픽셀(핀 위치) 매핑 테이블.
 * 기본값은 구역 중심점을 투영한 위치. 일러스트상 어색하면 zones.geojson의
 * properties.pin_px: [x, y] 로 직접 지정해 덮어쓴다.
 */
export const ZONE_PIN_PX: Record<string, Pixel> = Object.fromEntries(
  zoneFeatures.map((f) => {
    const { zone_id, pin_px } = f.properties
    const px = pin_px ? { x: pin_px[0], y: pin_px[1] } : projection.toPixel(ringCenter(f.geometry.coordinates))
    return [zone_id, px]
  }),
)
