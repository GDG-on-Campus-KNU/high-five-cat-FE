import type { ReactNode } from 'react'
import Switch from './Switch'

interface Props {
  title: string
  description: string
  checked: boolean
  onChange: (next: boolean) => void
  leading?: ReactNode
  disabled?: boolean
}

/** 제목·설명 + 유/무 버튼 (계정 및 권한, 알림 설정, 관심 개체) */
export default function ToggleRow({ title, description, checked, onChange, leading, disabled }: Props) {
  return (
    <div className="toggle-row">
      {leading}
      <div className="toggle-text">
        <p className="t-subtitle">{title}</p>
        <p className="t-caption">{description}</p>
      </div>
      <Switch checked={checked} onChange={onChange} label={title} disabled={disabled} />
    </div>
  )
}
