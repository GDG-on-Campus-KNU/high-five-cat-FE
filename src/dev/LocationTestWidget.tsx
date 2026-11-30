import { useState } from 'react'
import { isOnCampus } from '../config/campus'
import type { Fix, GeoStatus } from '../hooks/useGeolocation'
import { AI_MODES, setAiMode, useAiMode } from './aiOverride'
import { LOCATION_PRESETS, setLocationOverride, useLocationOverride } from './locationOverride'

interface Props {
  status: GeoStatus
  position: Fix | null
  canCapture: boolean
  onLogout?: () => void
}

/** 개발용: 위치를 버튼으로 바꿔가며 캠퍼스 판정/촬영 가능 여부 확인 */
export default function LocationTestWidget({ status, position, canCapture, onLogout }: Props) {
  const override = useLocationOverride()
  const aiMode = useAiMode()
  const [open, setOpen] = useState(false)
  const onCampus = position ? isOnCampus(position) : null

  if (!open) {
    return (
      <button className="devw-fab glass t-caption" onClick={() => setOpen(true)}>
        🧪 {override?.label ?? '실제 GPS'} · {canCapture ? '촬영 가능' : '촬영 불가'}
      </button>
    )
  }

  return (
    <div className="devw glass">
      <div className="devw-head">
        <span className="t-subtitle">🧪 위치 테스트</span>
        <button className="devw-x" onClick={() => setOpen(false)} aria-label="접기">
          ─
        </button>
      </div>

      <div className="devw-presets">
        <button
          className={`devw-chip t-caption${override === null ? ' on' : ''}`}
          onClick={() => setLocationOverride(null)}
        >
          실제 GPS
        </button>
        {LOCATION_PRESETS.map((p) => (
          <button
            key={p.id}
            className={`devw-chip t-caption${override?.id === p.id ? ' on' : ''}`}
            onClick={() => setLocationOverride(p)}
          >
            {p.label}
          </button>
        ))}
      </div>

      <dl className="devw-status t-caption">
        <dt>상태</dt>
        <dd>{status}</dd>
        <dt>좌표</dt>
        <dd>{position ? `${position.lat.toFixed(5)}, ${position.lng.toFixed(5)} (±${Math.round(position.accuracy)}m)` : '—'}</dd>
        <dt>캠퍼스</dt>
        <dd className={onCampus === null ? '' : onCampus ? 'ok' : 'ng'}>
          {onCampus === null ? '—' : onCampus ? '안 ✓' : '밖 ✗'}
        </dd>
        <dt>촬영</dt>
        <dd className={canCapture ? 'ok' : 'ng'}>{canCapture ? '가능 ✓' : '불가 ✗'}</dd>
      </dl>

      <div className="devw-head devw-sub">
        <span className="t-caption">AI 판별 결과 (목)</span>
      </div>
      <div className="devw-presets">
        {AI_MODES.map((m) => (
          <button key={m.id} className={`devw-chip t-caption${aiMode === m.id ? ' on' : ''}`} onClick={() => setAiMode(m.id)}>
            {m.label}
          </button>
        ))}
      </div>

      {onLogout && (
        <button className="devw-chip devw-logout t-caption" onClick={onLogout}>
          로그아웃 (로그인 화면 보기)
        </button>
      )}
    </div>
  )
}
