import { Link, useLocation } from 'react-router'
import bookActive from '../assets/icons/book-active.svg'
import book from '../assets/icons/book.svg'
import cameraActive from '../assets/icons/camera-active.svg'
import camera from '../assets/icons/camera.svg'
import mapActive from '../assets/icons/map-trifold-active.svg'
import map from '../assets/icons/map-trifold.svg'
import rankingActive from '../assets/icons/ranking-active.svg'
import ranking from '../assets/icons/ranking.svg'
import userActive from '../assets/icons/user-active.svg'
import user from '../assets/icons/user.svg'

const TABS = [
  { to: '/', label: '지도', icon: map, active: mapActive },
  { to: '/capture', label: '촬영', icon: camera, active: cameraActive },
  { to: '/dex', label: '도감', icon: book, active: bookActive },
  { to: '/ranking', label: '랭킹', icon: ranking, active: rankingActive },
  { to: '/my', label: 'MY', icon: user, active: userActive },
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
            <span className="nav-icon">
              <img className="icon-default" src={on ? t.active : t.icon} alt="" />
              <img className="icon-active" src={t.active} alt="" />
            </span>
            <span className="t-caption">{t.label}</span>
          </Link>
        )
      })}
    </nav>
  )
}
