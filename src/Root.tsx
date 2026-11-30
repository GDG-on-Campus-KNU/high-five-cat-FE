import { useEffect, useState } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useNavigate } from 'react-router'
import { getSession, logout, type Session } from './auth'
import SplashScreen from './components/SplashScreen'
import MainLayout from './layouts/MainLayout'
import AuthPage from './pages/AuthPage'
import AnimalDetailPage from './pages/dex/AnimalDetailPage'
import DexPage from './pages/dex/DexPage'
import TimelinePage from './pages/dex/TimelinePage'
import GpsGuidePage from './pages/GpsGuidePage'
import HomeMapPage from './pages/HomeMapPage'
import LoginPage from './pages/LoginPage'
import AccountPage from './pages/my/AccountPage'
import InterestsPage from './pages/my/InterestsPage'
import LogoutPage from './pages/my/LogoutPage'
import MyPage from './pages/my/MyPage'
import NotificationSettingsPage from './pages/notifications/NotificationSettingsPage'
import NotificationsPage from './pages/notifications/NotificationsPage'
import PermissionsPage from './pages/PermissionsPage'
import RankingPage from './pages/RankingPage'
import ZoneAnimalPage from './pages/ZoneAnimalPage'
import AddToExistingPage from './pages/capture/AddToExistingPage'
import AiResultPage from './pages/capture/AiResultPage'
import CapturePage from './pages/capture/CapturePage'
import RecognitionFailedPage from './pages/capture/RecognitionFailedPage'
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
 *   /capture/:sightingId     2.2.2 AI 판별 결과
 *   /capture/failed          2.2.5 인식 실패 (BE 업로드가 RECOGNITION_FAILED)
 *   /capture/:sightingId/new                 2.2.3 신규 등록
 *   /capture/:sightingId/existing/:animalId  2.2.4 기존 개체 사진 추가
 *   /dex                     2.3 동물 도감 (?filter=named|found|unfound)
 *   /dex/:animalId           2.3.1 발견 개체 상세 / 2.3.2 미발견 개체
 *   /timeline                2.3.3 사진 타임라인
 *   /ranking                 2.4 랭킹
 *   /my                      2.5 마이페이지
 *   /my/interests            2.5 관심 개체 관리
 *   /my/account              2.5 계정 및 권한
 *   /notifications           2.6 알림
 *   /notifications/settings  2.6.3 알림 설정
 *   /gps                     2.7 GPS 범위 안내 (캠퍼스 밖에서 촬영하려 할 때)
 *   ── 로그인 필요, 하단 네비 없음 ──
 *   /my/logout               2.5 로그아웃 확인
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
        <Route path="/capture/failed" element={<RecognitionFailedPage />} />
        <Route path="/capture/:sightingId" element={<AiResultPage />} />
        <Route path="/capture/:sightingId/new" element={<RegisterNewPage />} />
        <Route path="/capture/:sightingId/existing/:animalId" element={<AddToExistingPage />} />
        <Route path="/dex" element={<DexPage />} />
        <Route path="/dex/:animalId" element={<AnimalDetailPage />} />
        <Route path="/timeline" element={<TimelinePage />} />
        <Route path="/ranking" element={<RankingPage />} />
        <Route path="/my" element={<MyPage />} />
        <Route path="/my/interests" element={<InterestsPage />} />
        <Route path="/my/account" element={<AccountPage />} />
        <Route path="/notifications" element={<NotificationsPage />} />
        <Route path="/notifications/settings" element={<NotificationSettingsPage />} />
        <Route path="/gps" element={<GpsGuidePage />} />
      </Route>
      <Route path="/my/logout" element={authed(<LogoutPage onLogout={onLogout} />)} />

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
