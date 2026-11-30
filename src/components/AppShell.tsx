import type { ReactNode } from 'react'
import AuthBackground from './AuthBackground'
import { CaptureBackground, FailedBackground, GpsBackground, MyBackground, NoticeBackground } from './CaptureBackgrounds'
import PermissionsBackground from './PermissionsBackground'

interface Props {
  children: ReactNode
  /** 하단 네비게이션 (MainLayout이 그림). 콘텐츠가 네비에 가리지 않게 아래 여백을 확보 */
  withNav?: boolean
  /** 지도처럼 스크롤 없이 화면을 꽉 채우는 페이지 */
  fullscreen?: boolean
  /** 배경 패턴. 지도 화면은 지도 선과 색이 겹쳐서 'none' */
  pattern?: 'tail' | 'auth' | 'permissions' | 'capture' | 'failed' | 'my' | 'notice' | 'gps' | 'none'
}

/**
 * 공통 레이아웃 규칙 (디자인 가이드)
 * - 배경 패턴은 화면에 고정, 콘텐츠만 세로 스크롤
 * - 하단 네비는 화면 하단 고정
 * - 끝까지 스크롤했을 때 마지막 콘텐츠와 하단 네비 사이 39px 유지 (--content-end-gap)
 */
export default function AppShell({ children, withNav, fullscreen, pattern = 'tail' }: Props) {
  return (
    <div className={`shell${withNav ? ' has-nav' : ''}`}>
      <div className="shell-bg" aria-hidden>
        {pattern === 'tail' && <div className="tail-pattern" />}
        {pattern === 'auth' && <AuthBackground />}
        {pattern === 'permissions' && <PermissionsBackground />}
        {pattern === 'capture' && <CaptureBackground />}
        {pattern === 'failed' && <FailedBackground />}
        {pattern === 'my' && <MyBackground />}
        {pattern === 'notice' && <NoticeBackground />}
        {pattern === 'gps' && <GpsBackground />}
      </div>
      <main className={fullscreen ? 'shell-content fullscreen' : 'shell-content'}>{children}</main>
    </div>
  )
}
