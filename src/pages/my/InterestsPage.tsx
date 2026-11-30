import { useNavigate } from 'react-router'
import { fetchInterests, setInterest } from '../../api'
import ApiImg from '../../components/ApiImg'
import AppShell from '../../components/AppShell'
import PageHeader from '../../components/PageHeader'
import ToggleRow from '../../components/ToggleRow'
import { useLoad } from '../../hooks/useLoad'
import { useMain } from '../../layouts/MainLayout'

/** 2.5 관심 개체 관리: 목격 알림을 받을 동물 선택 (내가 발견한 개체만) */
export default function InterestsPage() {
  const navigate = useNavigate()
  const { showToast } = useMain()
  const { data, error, setData } = useLoad(fetchInterests, [])

  const toggle = (animalId: number, on: boolean) => {
    const prev = data
    setData((list) => list?.map((a) => (a.animalId === animalId ? { ...a, on } : a)) ?? null) // 먼저 반영
    setInterest(animalId, on).catch(() => {
      setData(prev)
      showToast('설정을 저장하지 못했어요. 잠시 후 다시 시도해 주세요')
    })
  }

  return (
    <AppShell withNav pattern="my">
      <PageHeader title="관심 개체 관리" onBack={() => navigate(-1)} />
      <div className="page">
        <div className="page-intro">
          <h2 className="t-title">관심 있는 동물을 선택하세요</h2>
          <p className="t-caption">목격 알림을 키거나 끌 수 있어요</p>
        </div>
        {error ? (
          <p className="empty-note t-body">목록을 불러오지 못했어요</p>
        ) : data && data.length === 0 ? (
          <p className="empty-note t-body">아직 발견한 친구가 없어요. 도감을 채우면 알림을 받을 수 있어요</p>
        ) : (
          <div className="menu-list">
            {data?.map((a) => (
              <ToggleRow
                key={a.animalId}
                leading={<span className="choice-avatar big"><ApiImg src={a.photoUrl} /></span>}
                title={a.name}
                description={a.zoneName}
                checked={a.on}
                onChange={(on) => toggle(a.animalId, on)}
              />
            ))}
          </div>
        )}
      </div>
    </AppShell>
  )
}
