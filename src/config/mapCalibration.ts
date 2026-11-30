import campusMapUrl from '../assets/map.svg'
import type { ControlPoint } from '../geo/types'

/**
 * 캠퍼스 일러스트. 교체 시 여기 3개(이미지, 크기, 기준점)만 바꾸면 된다.
 */
export const MAP_IMAGE_URL = campusMapUrl
export const MAP_SIZE = { width: 378, height: 385 }

/**
 * 위경도 ↔ 지도 픽셀 기준점.
 * TODO: 임시값. 일러스트상 정문/북문 픽셀 + 실제 위경도로 교체해야 핀/내 위치가 맞는 자리에 찍힘.
 *       서로 멀리 떨어진 기준점을 3개 이상 넣으면 자동으로 아핀 변환.
 */
export const CONTROL_POINTS: ControlPoint[] = [
  { name: '정문', lat: 35.8848, lng: 128.607, x: 103.2, y: 347.0 },
  { name: '북문', lat: 35.8935, lng: 128.608, x: 129.0, y: 64.9 },
]
