import MaskIcon from './MaskIcon'

interface Props {
  icon: string
  label: string
  onClick?: () => void
  size?: number
  className?: string
}

/** 아이콘 버튼. 누르는 동안 Point 색 (색만 바뀜 → iOS에서 한 번 탭으로 동작) */
export default function IconButton({ icon, label, onClick, size = 25, className = '' }: Props) {
  return (
    <button className={`icon-btn ${className}`} onClick={onClick} aria-label={label}>
      <MaskIcon src={icon} width={size} height={size} />
    </button>
  )
}
