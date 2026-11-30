import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import AppShell from '../../components/AppShell'
import ChoiceRow from '../../components/ChoiceRow'
import PageHeader from '../../components/PageHeader'
import ToggleRow from '../../components/ToggleRow'
import { useMain } from '../../layouts/MainLayout'
import {
  queryPermissions,
  requestCamera,
  requestLocation,
  requestNotification,
  type PermissionResult,
  type PermissionResults,
} from '../../permissions'

const ITEMS: { key: keyof PermissionResults; title: string; desc: string; request: () => Promise<PermissionResult> }[] = [
  { key: 'notification', title: '알림 권한', desc: '새로운 동물 목격 소식과 중요 안내', request: requestNotification },
  { key: 'camera', title: '카메라 권한', desc: '동물 사진 촬영 및 AI 판별에 사용', request: requestCamera },
  { key: 'location', title: '위치 권한', desc: '캠퍼스 지도와 동물 기록 위치 확인', request: requestLocation },
]

/**
 * 2.5 계정 및 권한.
 * 웹은 앱이 권한을 직접 끌 수 없어서: 켜기 → 브라우저 권한 요청, 끄기 → 기기 설정 안내.
 */
export default function AccountPage() {
  const navigate = useNavigate()
  const { showToast, geo } = useMain()
  const [perm, setPerm] = useState<PermissionResults | null>(null)

  useEffect(() => {
    queryPermissions().then(setPerm)
  }, [])

  const toggle = async (item: (typeof ITEMS)[number], next: boolean) => {
    if (!next) return showToast('권한은 브라우저·기기 설정에서 끌 수 있어요')
    if (perm?.[item.key] === 'unsupported') return showToast('이 브라우저에서는 지원하지 않아요')
    const r = await item.request()
    if (item.key === 'location' && r === 'granted') geo.start()
    setPerm((p) => (p ? { ...p, [item.key]: r } : p))
    if (r === 'denied') showToast('권한이 거부돼 있어요. 브라우저 설정에서 허용해 주세요')
  }

  return (
    <AppShell withNav pattern="none">
      <PageHeader title="계정 및 권한" onBack={() => navigate(-1)} />
      <div className="page">
        <h2 className="t-title page-intro">계정 및 권한</h2>
        <div className="menu-list">
          {ITEMS.map((it) => (
            <ToggleRow
              key={it.key}
              title={it.title}
              description={it.desc}
              checked={perm?.[it.key] === 'granted'}
              disabled={!perm}
              onChange={(next) => toggle(it, next)}
            />
          ))}
          <ChoiceRow danger title="로그아웃" description="KNU 계정 로그아웃" onClick={() => navigate('/my/logout')} />
        </div>
      </div>
    </AppShell>
  )
}
