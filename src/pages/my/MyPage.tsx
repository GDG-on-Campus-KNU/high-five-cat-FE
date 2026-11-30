import { useNavigate } from 'react-router'
import logoIcon from '../../assets/logo-icon.svg'
import { fetchMyStats } from '../../api'
import { getSession } from '../../auth'
import AppShell from '../../components/AppShell'
import ChoiceRow from '../../components/ChoiceRow'
import PageHeader from '../../components/PageHeader'
import { useLoad } from '../../hooks/useLoad'

/** 2.5 마이페이지 */
export default function MyPage() {
  const navigate = useNavigate()
  const session = getSession()
  const { data: stats } = useLoad(fetchMyStats, [])

  const menus = [
    { title: '내 촬영 기록', desc: '촬영일별 사진 보기', to: '/timeline' },
    { title: '내 발견 개체', desc: '네이밍 개체 / 발견 개체', to: '/dex?filter=found' },
    { title: '관심 개체 관리', desc: '알림 받을 동물 선택', to: '/my/interests' },
    { title: '계정 및 권한', desc: '로그아웃 / 권한 안내', to: '/my/account' },
  ]

  return (
    <AppShell withNav pattern="my">
      <PageHeader title="마이페이지" />
      <div className="page">
        <div className="profile">
          <img src={logoIcon} width={65} height={65} alt="" />
          <div>
            <h2 className="t-title profile-name">{session?.name ?? 'KNU 계정'}</h2>
            <p className="t-body">KNU 계정 인증 완료</p>
          </div>
        </div>

        <dl className="stat-card">
          <div>
            <dt className="t-body">촬영</dt>
            <dd>{stats ? `${stats.shots} 회` : '-'}</dd>
          </div>
          <div>
            <dt className="t-body">발견</dt>
            <dd>{stats ? `${stats.found} 마리` : '-'}</dd>
          </div>
          <div>
            <dt className="t-body">네이밍</dt>
            <dd>{stats ? `${stats.named} 마리` : '-'}</dd>
          </div>
        </dl>

        <div className="menu-list">
          {menus.map((m) => (
            <ChoiceRow key={m.title} title={m.title} description={m.desc} onClick={() => navigate(m.to)} />
          ))}
        </div>
      </div>
    </AppShell>
  )
}
