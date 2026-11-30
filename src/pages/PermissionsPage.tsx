import { useState } from 'react'
import bellIcon from '../assets/icons/bell.svg'
import cameraIcon from '../assets/icons/camera.svg'
import locationIcon from '../assets/icons/map-pin-area.svg'
import AppShell from '../components/AppShell'
import PageHeader from '../components/PageHeader'
import { requestAllPermissions } from '../permissions'

const ITEMS = [
  { icon: cameraIcon, title: '카메라', desc: '동물 사진 촬영 및 AI 판별' },
  { icon: locationIcon, title: '위치', desc: '캠퍼스 지도와 GPS 범위 확인' },
  { icon: bellIcon, title: '알림', desc: '관심 동물의 목격 소식' },
]

/** 1.1.1.3 앱 전체 접근 권한. 항목은 설명용(클릭 불가), 버튼으로 한 번에 요청 */
export default function PermissionsPage({ onDone }: { onDone: () => void }) {
  const [pending, setPending] = useState(false)

  const request = async () => {
    setPending(true)
    await requestAllPermissions()
    onDone()
  }

  return (
    <AppShell pattern="permissions">
      <PageHeader title="앱 전체 접근 권한" />

      <div className="auth perm">
        <div className="auth-intro">
          <h2 className="t-title">동물 친구를 찾으려면</h2>
          <p className="t-caption">아래 권한을 허용해 주세요</p>
        </div>

        <ul className="perm-list">
          {ITEMS.map((it) => (
            <li key={it.title} className="perm-item glass">
              <img src={it.icon} width={36} height={36} alt="" />
              <div>
                <p className="t-subtitle">{it.title}</p>
                <p className="t-caption">{it.desc}</p>
              </div>
            </li>
          ))}
        </ul>

        <button className="auth-submit t-subtitle" onClick={request} disabled={pending}>
          {pending ? '권한 요청 중...' : '권한 요청하기'}
        </button>
        <p className="perm-note t-caption">권한은 기기 설정에서 변경</p>
      </div>
    </AppShell>
  )
}
