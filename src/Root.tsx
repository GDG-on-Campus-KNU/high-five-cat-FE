import { useEffect, useState } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useNavigate } from 'react-router'
import { getSession, logout, type Session } from './auth'
import SplashScreen from './components/SplashScreen'
import MainLayout from './layouts/MainLayout'
import AuthPage from './pages/AuthPage'
import ComingSoonPage from './pages/ComingSoonPage'
import HomeMapPage from './pages/HomeMapPage'
import LoginPage from './pages/LoginPage'
import PermissionsPage from './pages/PermissionsPage'
import ZoneAnimalPage from './pages/ZoneAnimalPage'
import AddToExistingPage from './pages/capture/AddToExistingPage'
import AiResultPage from './pages/capture/AiResultPage'
import CapturePage from './pages/capture/CapturePage'
import RegisterNewPage from './pages/capture/RegisterNewPage'

const SPLASH_MIN_MS = 1500 // 로딩 화면 최소 노출 시간

/**
 * 라우트
 *   /login                   1.1 경북대 로그인
 *   /login/verify            1.1.1 계정 인증
 *   /onboarding/permissions  1.1.1.3 접근 권한 (로그인 직후)
 *   ── 로그인 필요 + 하단 네비 (MainLayout) ──
 *   /                        2 홈 지도
 *   /zone/:zoneId            2.1.2 구역별 동물 정보
 *   /capture                 2.2 사진 촬영
 *   /capture/:sightingId     2.2.2 AI 판별 결과 (실패면 2.2.5)
 *   /capture/:sightingId/new                 2.2.3 신규 등록
 *   /capture/:sightingId/existing/:animalId  2.2.4 기존 개체 사진 추가
 *   /timeline /dex /ranking /my   (시안 대기)
 */
function AppRoutes() {
  const navigate = useNavigate()
  const [session, setSession] = useState<Session | null>(getSession)

  const onLoggedIn = (s: Session) => {
    setSession(s)
    navigate('/onboarding/permissions', { replace: true })
  }
  const onLogout = () => {
    logout()
    setSession(null)
  }

  const guestOnly = (el: React.ReactElement) => (session ? <Navigate to="/" replace /> : el)
  const authed = (el: React.ReactElement) => (session ? el : <Navigate to="/login" replace />)

  return (
    <Routes>
      <Route path="/login" element={guestOnly(<LoginPage onStart={() => navigate('/login/verify')} />)} />
      <Route path="/login/verify" element={guestOnly(<AuthPage onBack={() => navigate(-1)} onSuccess={onLoggedIn} />)} />
      <Route
        path="/onboarding/permissions"
        element={authed(<PermissionsPage onDone={() => navigate('/', { replace: true })} />)}
      />

      <Route element={authed(<MainLayout onLogout={onLogout} />)}>
        <Route path="/" element={<HomeMapPage />} />
        <Route path="/zone/:zoneId" element={<ZoneAnimalPage />} />
        <Route path="/capture" element={<CapturePage />} />
        <Route path="/capture/:sightingId" element={<AiResultPage />} />
        <Route path="/capture/:sightingId/new" element={<RegisterNewPage />} />
        <Route path="/capture/:sightingId/existing/:animalId" element={<AddToExistingPage />} />
        <Route path="/timeline" element={<ComingSoonPage title="사진 타임라인" back />} />
        <Route path="/dex" element={<ComingSoonPage title="도감" />} />
        <Route path="/ranking" element={<ComingSoonPage title="랭킹" />} />
        <Route path="/my" element={<ComingSoonPage title="MY" />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default function Root() {
  const [splash, setSplash] = useState<'show' | 'leaving' | 'gone'>('show')

  useEffect(() => {
    Promise.all([document.fonts?.ready, new Promise((r) => setTimeout(r, SPLASH_MIN_MS))]).finally(() =>
      setSplash('leaving'),
    )
  }, [])

  return (
    <BrowserRouter>
      <AppRoutes />
      {splash !== 'gone' && <SplashScreen leaving={splash === 'leaving'} onExited={() => setSplash('gone')} />}
    </BrowserRouter>
  )
}
