import type { ReactNode } from 'react'
import backIcon from '../assets/icons/back.svg'
import backActiveIcon from '../assets/icons/back-active.svg'
import IconButton from './IconButton'

interface Props {
  title: string
  onBack?: () => void
  /** 왼쪽 슬롯 (onBack이 있으면 무시) */
  left?: ReactNode
  right?: ReactNode
}

/** 상단 고정 헤더 (glass). 아이콘은 누르는 동안 Point 색 버전으로 바뀜 */
export default function PageHeader({ title, onBack, left, right }: Props) {
  return (
    <header className="page-header glass">
      <div className="page-header-side left">
        {onBack ? (
          <IconButton icon={backIcon} activeIcon={backActiveIcon} label="뒤로" onClick={onBack} className="back" />
        ) : (
          left
        )}
      </div>
      <h1 className="t-body">{title}</h1>
      <div className="page-header-side right">{right}</div>
    </header>
  )
}
