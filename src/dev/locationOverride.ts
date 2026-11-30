/**
 * 개발용 위치 덮어쓰기. 값이 있으면 useGeolocation이 실제 GPS 대신 이 값을 쓴다.
 * 프로덕션 빌드에서는 위젯이 렌더되지 않으므로 항상 null.
 */
import { useSyncExternalStore } from 'react'

export interface LocationPreset {
  id: string
  label: string
  lat: number
  lng: number
  accuracy: number
}

export const LOCATION_PRESETS: LocationPreset[] = [
  { id: 'inside', label: '경북대 안', lat: 35.889, lng: 128.613, accuracy: 12 },
  { id: 'edge', label: '경계 근처(15m 밖)', lat: 35.889, lng: 128.60433, accuracy: 15 },
  { id: 'outside', label: '경북대 밖', lat: 35.88, lng: 128.606, accuracy: 10 },
  { id: 'weak', label: '정확도 낮음(150m)', lat: 35.889, lng: 128.613, accuracy: 150 },
]

const KEY = 'mannanyang.dev.locationPreset'
const listeners = new Set<() => void>()

let current: LocationPreset | null = (() => {
  if (!import.meta.env.DEV) return null
  try {
    // ?loc=inside|edge|outside|weak 로도 지정 가능
    const id = new URLSearchParams(location.search).get('loc') ?? sessionStorage.getItem(KEY)
    return LOCATION_PRESETS.find((p) => p.id === id) ?? null
  } catch {
    return null
  }
})()

export function setLocationOverride(preset: LocationPreset | null) {
  current = preset
  try {
    if (preset) sessionStorage.setItem(KEY, preset.id)
    else sessionStorage.removeItem(KEY)
  } catch {
    /* 저장 실패해도 동작엔 지장 없음 */
  }
  listeners.forEach((l) => l())
}

export function getLocationOverride() {
  return current
}

export function useLocationOverride() {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb)
      return () => listeners.delete(cb)
    },
    getLocationOverride,
  )
}
