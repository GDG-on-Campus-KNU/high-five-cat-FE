import { useState } from 'react'
import { useNavigate } from 'react-router'
import { fetchNotifications, markNotificationRead, type AppNotification } from '../../api'
import AppShell from '../../components/AppShell'
import ChipBar from '../../components/ChipBar'
import ChoiceRow from '../../components/ChoiceRow'
import { GearIcon } from '../../components/icons'
import PageHeader from '../../components/PageHeader'
import { useLoad } from '../../hooks/useLoad'
import { josa } from '../../utils/josa'
import { timeAgo } from '../../utils/time'

type Tab = 'recent' | 'interest' | 'read'
const TABS: { id: Tab; label: string; match: (n: AppNotification) => boolean }[] = [
  { id: 'recent', label: '최근 알림', match: (n) => !n.read },
  { id: 'interest', label: '관심 동물', match: (n) => !n.read && n.interest },
  { id: 'read', label: '확인 완료', match: (n) => n.read },
]
const EMPTY: Record<Tab, string> = {
  recent: '새로운 알림이 없어요',
  interest: '관심 동물의 새 소식이 없어요',
  read: '확인한 알림이 없어요',
}

const message = (n: AppNotification) =>
  n.kind === 'sighting' ? `${josa(n.animalName, '이', '가')} 목격됐어요` : `${n.animalName}의 새 사진이 등록됐어요`

/** 2.6 알림 (최근 알림 / 관심 동물 / 확인 완료). 누르면 확인 처리 후 개체 상세로 */
export default function NotificationsPage() {
  const navigate = useNavigate()
  const [tab, setTab] = useState<Tab>('recent')
  const { data, error, setData } = useLoad(fetchNotifications, [])
  const list = data?.filter(TABS.find((t) => t.id === tab)!.match) ?? []

  const open = (n: AppNotification) => {
    if (!n.read) {
      setData((all) => all?.map((x) => (x.id === n.id ? { ...x, read: true } : x)) ?? null)
      markNotificationRead(n.id).catch(() => {})
    }
    navigate(`/dex/${n.animalId}`)
  }

  return (
    <AppShell withNav pattern="notice">
      <PageHeader
        title="알림"
        onBack={() => navigate(-1)}
        right={
          <button className="icon-btn gear-btn" aria-label="알림 설정" onClick={() => navigate('/notifications/settings')}>
            <GearIcon />
          </button>
        }
      />
      <ChipBar sticky label="알림 분류" items={TABS} value={tab} onChange={setTab} />

      {error ? (
        <p className="empty-note t-body">알림을 불러오지 못했어요</p>
      ) : data && list.length === 0 ? (
        <p className="empty-note t-body">{EMPTY[tab]}</p>
      ) : (
        <div className="menu-list page noti-list">
          {list.map((n) => (
            <ChoiceRow
              key={n.id}
              highlighted={n.read}
              leading={<span className="noti-dot" />}
              title={message(n)}
              description={`${n.zoneName} • ${timeAgo(n.at)}`}
              onClick={() => open(n)}
            />
          ))}
        </div>
      )}
    </AppShell>
  )
}
