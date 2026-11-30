import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { Outlet, useNavigate } from 'react-router'
import { fetchMapSightings, type MapZone } from '../api'
import BottomNav from '../components/BottomNav'
import PermissionDeniedGuide from '../components/PermissionDeniedGuide'
import { isOnCampus } from '../config/campus'
import LocationTestWidget from '../dev/LocationTestWidget'
import { useGeolocation } from '../hooks/useGeolocation'

export const OUT_OF_CAMPUS_MSG = '현재 대구캠퍼스(산격동)에서만 이용할 수 있어요'
const MAP_REFRESH_MS = 60_000
const CLOCK_TICK_MS = 15_000

interface MainContextValue {
  geo: ReturnType<typeof useGeolocation>
  onCampus: boolean | null
  canCapture: boolean
  zones: MapZone[]
  now: number
  openCamera: () => void
  showToast: (msg: string) => void
  showDeniedGuide: () => void
  /** 업로드 후 지도 목격 목록 새로고침 */
  reloadZones: () => void
}

const MainContext = createContext<MainContextValue | null>(null)

export function useMain() {
  const v = useContext(MainContext)
  if (!v) throw new Error('useMain은 MainLayout 안에서만 쓸 수 있어요')
  return v
}

/**
 * 로그인 후 화면 공통: 위치 · 목격 데이터 · 카메라 · 하단 네비 · 토스트.
 * 네비의 "촬영"은 어느 화면에서든 같은 흐름(위치 확인 → 카메라)으로 동작한다.
 */
export default function MainLayout({ onLogout }: { onLogout: () => void }) {
  const geo = useGeolocation()
  const [zones, setZones] = useState<MapZone[]>([])
  const [now, setNow] = useState(Date.now())
  const navigate = useNavigate()
  const [deniedGuide, setDeniedGuide] = useState(false)
  const [toast, setToast] = useState<string | null>(null)

  const pos = geo.position
  const onCampus = pos ? isOnCampus(pos) : null
  const canCapture = geo.status === 'ready' && onCampus === true

  const loadZones = useCallback(
    () =>
      fetchMapSightings()
        .then((r) => setZones(r.zones))
        .catch(() => {}),
    [],
  )
  useEffect(() => {
    loadZones()
    const a = setInterval(loadZones, MAP_REFRESH_MS)
    const b = setInterval(() => setNow(Date.now()), CLOCK_TICK_MS)
    return () => {
      clearInterval(a)
      clearInterval(b)
    }
  }, [loadZones])

  useEffect(() => {
    if (geo.status === 'denied') setDeniedGuide(true)
  }, [geo.status])

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 3000)
    return () => clearTimeout(t)
  }, [toast])

  /** 촬영 화면으로 (위치·캠퍼스 조건은 촬영 화면에서 안내하고 셔터를 막음) */
  const openCamera = () => {
    if (geo.status === 'idle') geo.start() // 탭 직후에 권한 요청
    navigate('/capture')
  }

  const value: MainContextValue = {
    geo,
    onCampus,
    canCapture,
    zones,
    now,
    openCamera,
    showToast: setToast,
    showDeniedGuide: () => setDeniedGuide(true),
    reloadZones: () => void loadZones(),
  }

  return (
    <MainContext.Provider value={value}>
      <Outlet />
      <BottomNav />

      {toast && <div className="toast glass t-body">{toast}</div>}

      {deniedGuide && <PermissionDeniedGuide onClose={() => setDeniedGuide(false)} />}

      {import.meta.env.DEV && <LocationTestWidget status={geo.status} position={pos} canCapture={canCapture} onLogout={onLogout} />}
    </MainContext.Provider>
  )
}
