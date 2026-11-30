import { makeLocalPlane } from './local'
import type { ControlPoint, LatLng, Pixel } from './types'

/**
 * 위경도 → SVG 픽셀 변환.
 *
 * - 기준점 2개: 닮음 변환(이동+회전+균일 스케일). 일러스트가 실제 비율을 유지한다는 가정.
 * - 기준점 3개 이상: 최소제곱 아핀 변환(축별 스케일/기울어짐까지 보정).
 *
 * 기준점만 추가하면 자동으로 아핀으로 바뀐다 (config/mapCalibration.ts).
 * 계산은 기준점 중심 로컬 평면(미터, y는 남쪽이 +)에서 한다. SVG도 y가 아래로 +라서
 * 이렇게 하면 2점 닮음 변환에서 반전(reflection)이 필요 없다.
 */
export interface MapProjection {
  kind: 'similarity' | 'affine'
  toPixel(p: LatLng): Pixel
  /** 1m가 지도 픽셀 몇 개인지 (오차 원 반지름 계산용) */
  pixelsPerMeter: number
  /** 기준점에서의 재투영 오차 최댓값(px). 아핀 보정 품질 확인용 */
  maxResidualPx: number
}

/** [a, b, c, d, e, f]: x' = a·u + b·v + c,  y' = d·u + e·v + f */
type Affine = [number, number, number, number, number, number]

export function createProjection(points: ControlPoint[]): MapProjection {
  if (points.length < 2) throw new Error('기준점이 2개 이상 필요합니다')

  const origin = {
    lat: points.reduce((s, p) => s + p.lat, 0) / points.length,
    lng: points.reduce((s, p) => s + p.lng, 0) / points.length,
  }
  const plane = makeLocalPlane(origin)
  const toUV = (p: LatLng) => {
    const m = plane.toMeters(p)
    return { u: m.x, v: -m.y }
  }
  const uv = points.map(toUV)

  const kind = points.length === 2 ? 'similarity' : 'affine'
  const T = kind === 'similarity' ? fitSimilarity(uv, points) : fitAffine(uv, points)
  const apply = ({ u, v }: { u: number; v: number }): Pixel => ({
    x: T[0] * u + T[1] * v + T[2],
    y: T[3] * u + T[4] * v + T[5],
  })

  const maxResidualPx = Math.max(
    ...points.map((p, i) => {
      const q = apply(uv[i])
      return Math.hypot(q.x - p.x, q.y - p.y)
    }),
  )

  return {
    kind,
    toPixel: (p) => apply(toUV(p)),
    pixelsPerMeter: Math.sqrt(Math.abs(T[0] * T[4] - T[1] * T[3])),
    maxResidualPx,
  }
}

/** 복소수 z' = a·z + b 로 2점을 정확히 맞춘다. */
function fitSimilarity(uv: { u: number; v: number }[], px: Pixel[]): Affine {
  const [z1, z2] = uv
  const du = z2.u - z1.u
  const dv = z2.v - z1.v
  const dx = px[1].x - px[0].x
  const dy = px[1].y - px[0].y
  const den = du * du + dv * dv
  if (den === 0) throw new Error('두 기준점의 위경도가 같습니다')
  // a = (dx + i·dy) / (du + i·dv)
  const ar = (dx * du + dy * dv) / den
  const ai = (dy * du - dx * dv) / den
  const bx = px[0].x - (ar * z1.u - ai * z1.v)
  const by = px[0].y - (ai * z1.u + ar * z1.v)
  return [ar, -ai, bx, ai, ar, by]
}

/** 최소제곱 아핀: 정규방정식 (AᵀA)p = Aᵀb 를 x, y 축별로 푼다. */
function fitAffine(uv: { u: number; v: number }[], px: Pixel[]): Affine {
  const M = [
    [0, 0, 0],
    [0, 0, 0],
    [0, 0, 0],
  ]
  const bx = [0, 0, 0]
  const by = [0, 0, 0]
  uv.forEach(({ u, v }, i) => {
    const row = [u, v, 1]
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) M[r][c] += row[r] * row[c]
      bx[r] += row[r] * px[i].x
      by[r] += row[r] * px[i].y
    }
  })
  const [a, b, c] = solve3(M, bx)
  const [d, e, f] = solve3(M, by)
  return [a, b, c, d, e, f]
}

function solve3(M: number[][], b: number[]): [number, number, number] {
  const det = (m: number[][]) =>
    m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) -
    m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) +
    m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0])
  const D = det(M)
  if (Math.abs(D) < 1e-9) throw new Error('기준점이 한 직선 위에 있어 아핀 변환을 구할 수 없습니다')
  const col = (k: number) => M.map((row, r) => row.map((v, c) => (c === k ? b[r] : v)))
  return [det(col(0)) / D, det(col(1)) / D, det(col(2)) / D]
}
