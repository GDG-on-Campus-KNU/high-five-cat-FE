import { useNavigate } from 'react-router'
import { fetchNotificationSettings, saveNotificationSettings, type NotificationSettings } from '../../api'
import AppShell from '../../components/AppShell'
import PageHeader from '../../components/PageHeader'
import ToggleRow from '../../components/ToggleRow'
import { useLoad } from '../../hooks/useLoad'
import { useMain } from '../../layouts/MainLayout'

/** 2.6.3 알림 설정. 전체 알림을 끄면 하위 알림도 모두 꺼짐 */
export default function NotificationSettingsPage() {
  const navigate = useNavigate()
  const { showToast } = useMain()
  const { data: s, setData } = useLoad(fetchNotificationSettings, [])

  const save = (next: NotificationSettings) => {
    const prev = s
    setData(next)
    saveNotificationSettings(next).catch(() => {
      setData(prev)
      showToast('설정을 저장하지 못했어요. 잠시 후 다시 시도해 주세요')
    })
  }
  const setChild = (key: 'interest' | 'news', on: boolean) => {
    if (!s) return
    const next = { ...s, [key]: on }
    save({ ...next, all: next.interest || next.news })
  }

  return (
    <AppShell withNav pattern="notice">
      <PageHeader title="알림 설정" onBack={() => navigate(-1)} />
      <div className="page">
        <div className="page-intro">
          <h2 className="t-title">푸시 알림</h2>
          <p className="t-body">알림 수신 여부를 설정할 수 있어요</p>
        </div>
        <div className="menu-list">
          <ToggleRow
            title="전체 알림"
            description="앱에서 발송되는 모든 알림"
            checked={!!s?.all}
            disabled={!s}
            onChange={(on) => save({ all: on, interest: on, news: on })}
          />
          <ToggleRow
            title="관심 동물 목격"
            description="선택한 동물이 발견되면 알림"
            checked={!!s?.interest}
            disabled={!s}
            onChange={(on) => setChild('interest', on)}
          />
          <ToggleRow
            title="촬영 / 도감 소식"
            description="새 사진과 도감 업데이트"
            checked={!!s?.news}
            disabled={!s}
            onChange={(on) => setChild('news', on)}
          />
        </div>
      </div>
    </AppShell>
  )
}
