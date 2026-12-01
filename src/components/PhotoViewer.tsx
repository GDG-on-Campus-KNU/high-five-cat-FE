import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import BigPhotoFrame from './BigPhotoFrame'

interface Props {
  src?: string
  title: string
  /** ISO 시각 */
  seenAt: string
  zoneName: string
  onClose: () => void
}

const fmt = (iso: string) => {
  const d = new Date(iso)
  const h = d.getHours()
  return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')} ${h < 12 ? '오전' : '오후'} ${h % 12 || 12}:${String(d.getMinutes()).padStart(2, '0')}`
}

/** 목격 사진 크게 보기: 사진 + "공삼이 #1" + 찍은 시각 + 위치. 배경이나 닫기를 누르면 닫힘 */
export default function PhotoViewer({ src, title, seenAt, zoneName, onClose }: Props) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return createPortal(
    <div className="dialog-backdrop" onClick={onClose}>
      <div className="photo-viewer" role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}>
        <BigPhotoFrame src={src} alt={title} />
        <div className="photo-viewer-info">
          <h2 className="t-title">{title}</h2>
          <p className="t-caption">
            {fmt(seenAt)}
            {zoneName && ` • ${zoneName}`}
          </p>
        </div>
        <button className="btn-outline t-subtitle photo-viewer-close" onClick={onClose}>
          닫기
        </button>
      </div>
    </div>,
    document.body,
  )
}
