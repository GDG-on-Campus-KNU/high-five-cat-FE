import { describe, expect, it } from 'vitest'
import { CONTROL_POINTS } from '../config/mapCalibration'
import { isOnCampus } from '../config/campus'
import { createProjection } from './projection'

describe('createProjection', () => {
  it('2점 닮음 변환은 기준점을 정확히 맞춘다', () => {
    const p = createProjection(CONTROL_POINTS)
    expect(p.kind).toBe('similarity')
    expect(p.maxResidualPx).toBeLessThan(1e-6)
  })

  it('3점 이상이면 아핀 변환으로 바뀌고 같은 결과를 낸다', () => {
    const sim = createProjection(CONTROL_POINTS)
    const extra = { name: '동쪽', lat: 35.889, lng: 128.615 }
    const third = { ...extra, ...sim.toPixel(extra) }
    const aff = createProjection([...CONTROL_POINTS, third])
    expect(aff.kind).toBe('affine')
    const q = { lat: 35.887, lng: 128.611 }
    expect(aff.toPixel(q).x).toBeCloseTo(sim.toPixel(q).x, 1)
    expect(aff.toPixel(q).y).toBeCloseTo(sim.toPixel(q).y, 1)
  })
})

describe('isOnCampus', () => {
  it('BE와 같은 25m 버퍼', () => {
    expect(isOnCampus({ lat: 35.889, lng: 128.613 })).toBe(true)
    expect(isOnCampus({ lat: 35.889, lng: 128.60433 })).toBe(true) // ~15m 밖
    expect(isOnCampus({ lat: 35.889, lng: 128.60383 })).toBe(false) // ~60m 밖
  })
})
