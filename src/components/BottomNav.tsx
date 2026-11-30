import { Link, useLocation } from 'react-router'
import book from '../assets/icons/book.svg'
import camera from '../assets/icons/camera.svg'
import map from '../assets/icons/map-trifold.svg'
import ranking from '../assets/icons/ranking.svg'
import user from '../assets/icons/user.svg'
import MaskIcon from './MaskIcon'

const TABS = [
  { to: '/', label: '지도', icon: map },
  { to: '/capture', label: '촬영', icon: camera },
  { to: '/dex', label: '도감', icon: book },
  { to: '/ranking', label: '랭킹', icon: ranking },
  { to: '/my', label: 'MY', icon: user },
]

/** 하단 네비게이션 */
export default function BottomNav() {
  const { pathname } = useLocation()
  // 지도 탭: 홈 지도 + 구역 동물 정보(/zone/...), 촬영 탭: 촬영 ~ AI 판별 ~ 등록(/capture/...)
  // 도감 탭: 도감 + 개체 상세 + 사진 타임라인, MY 탭: 마이페이지 하위 화면
  const isOn = (to: string) =>
    to === '/'
      ? pathname === '/' || pathname.startsWith('/zone')
      : to === '/dex'
        ? pathname.startsWith('/dex') || pathname.startsWith('/timeline')
        : pathname.startsWith(to)

  return (
    <nav className="bottom-nav glass">
      {TABS.map((t) => {
        const on = isOn(t.to)
        return (
          <Link key={t.to} to={t.to} className={`nav-item${on ? ' on' : ''}`} aria-current={on ? 'page' : undefined}>
            <MaskIcon src={t.icon} width={32} height={32} />
            <span className="t-caption">{t.label}</span>
          </Link>
        )
      })}
    </nav>
  )
}
