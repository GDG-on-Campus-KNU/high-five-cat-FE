import type { ReactNode } from 'react'
import { createPortal } from 'react-dom'

interface Props {
  icon?: ReactNode
  title: string
  description?: ReactNode
  cancelLabel?: string
  confirmLabel: string
  onCancel: () => void
  onConfirm: () => void
}

/** 가운데 확인창 (glass). 이동하기 버튼은 누르면 Point로 채워짐 */
export default function ConfirmDialog({ icon, title, description, cancelLabel = '취소', confirmLabel, onCancel, onConfirm }: Props) {
  // body에 직접 그려서 하단 네비까지 덮음
  return createPortal(
    <div className="dialog-backdrop" onClick={onCancel}>
      <div className="dialog glass" role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}>
        {icon && <div className="dialog-icon">{icon}</div>}
        <h2 className="t-subtitle">{title}</h2>
        {description && <p className="t-caption">{description}</p>}
        <div className="dialog-actions">
          <button className="btn-outline t-subtitle" onClick={onCancel}>
            {cancelLabel}
          </button>
          <button className="btn-outline point t-subtitle" onClick={onConfirm}>
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  )
}
