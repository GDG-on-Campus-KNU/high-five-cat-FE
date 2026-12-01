import { useCallback, useEffect, useRef, useState } from 'react'
import { MAX_ACCURACY_M } from '../config/campus'
import { getLocationOverride, useLocationOverride } from '../dev/locationOverride'

export interface Fix {
  lat: number
  lng: number
  accuracy: number // m
  timestamp: number
}

export type GeoStatus =
  | 'idle' // 아직 요청 안 함 (권한 프롬프트를 띄우지 않은 상태)
  | 'locating' // 요청했지만 아직 위치가 없거나 accuracy > MAX_ACCURACY_M (BE 기준)
  | 'ready' // accuracy ≤ MAX_ACCURACY_M
  | 'denied' // 권한 거부 (err.code === 1)
  | 'unavailable' // 위치를 구할 수 없음 (err.code === 2)
  | 'unsupported' // geolocation 미지원
  | 'insecure' // HTTPS가 아님

export function useGeolocation() {
  const [status, setStatus] = useState<GeoStatus>('idle')
  const [position, setPosition] = useState<Fix | null>(null)
  const watchId = useRef<number | null>(null)
  const latest = useRef<Fix | null>(null)

  const stop = useCallback(() => {
    if (watchId.current !== null) navigator.geolocation.clearWatch(watchId.current)
    watchId.current = null
  }, [])

  /** 반드시 사용자 액션(버튼 클릭)에서 호출 → 그때 권한 프롬프트가 뜬다 */
  const start = useCallback(() => {
    if (!window.isSecureContext) return setStatus('insecure')
    if (!('geolocation' in navigator)) return setStatus('unsupported')
    if (watchId.current !== null) return
    setStatus('locating')
    watchId.current = navigator.geolocation.watchPosition(
      (pos) => {
        const fix: Fix = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          accuracy: pos.coords.accuracy,
          timestamp: pos.timestamp,
        }
        latest.current = fix
        setPosition(fix)
        setStatus(fix.accuracy <= MAX_ACCURACY_M ? 'ready' : 'locating')
      },
      (err) => {
        if (err.code === err.PERMISSION_DENIED) {
          stop()
          setStatus('denied')
        } else if (err.code === err.POSITION_UNAVAILABLE) {
          setStatus('unavailable') // watch는 유지 → 신호가 잡히면 다시 ready로 회복
        }
        // TIMEOUT(3)은 watch가 계속되므로 무시
      },
      { enableHighAccuracy: true, maximumAge: 0 },
    )
  }, [stop])

  // 이미 권한이 허용된 사용자면 프롬프트 없이 바로 시작 (거부/미결정이면 버튼을 기다림)
  useEffect(() => {
    navigator.permissions
      ?.query({ name: 'geolocation' })
      .then((s) => {
        if (s.state === 'granted') start()
      })
      .catch(() => {})
    return stop
  }, [start, stop])

  /** 촬영 순간의 최신 위치 (렌더 타이밍과 무관하게) */
  const getLatest = useCallback((): Fix | null => {
    const o = getLocationOverride()
    return o ? { lat: o.lat, lng: o.lng, accuracy: o.accuracy, timestamp: Date.now() } : latest.current
  }, [])

  // 개발용 위치 덮어쓰기 (LocationTestWidget)
  const override = useLocationOverride()
  if (override) {
    const fix: Fix = { lat: override.lat, lng: override.lng, accuracy: override.accuracy, timestamp: 0 }
    return {
      status: (fix.accuracy <= MAX_ACCURACY_M ? 'ready' : 'locating') as GeoStatus,
      position: fix,
      start: () => {},
      getLatest,
    }
  }

  return { status, position, start, getLatest }
}
