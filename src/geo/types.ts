export interface LatLng {
  lat: number
  lng: number
}

/** SVG 지도 좌표 (viewBox 기준 픽셀) */
export interface Pixel {
  x: number
  y: number
}

/** 위경도 ↔ 지도 픽셀 기준점 */
export interface ControlPoint extends LatLng, Pixel {
  name: string
}
