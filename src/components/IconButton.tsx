interface Props {
  icon: string
  /** 누르는 동안 보일 아이콘 (Point 색 버전) */
  activeIcon?: string
  label: string
  onClick?: () => void
  size?: number
  className?: string
}

/** 기본/누름 아이콘 두 장을 겹쳐 두고 :active 때 바꿔 보여주는 버튼 */
export default function IconButton({ icon, activeIcon, label, onClick, size = 25, className = '' }: Props) {
  return (
    <button className={`icon-btn ${className}`} onClick={onClick} aria-label={label}>
      <img className="icon-default" src={icon} width={size} height={size} alt="" />
      {activeIcon && <img className="icon-active" src={activeIcon} width={size} height={size} alt="" />}
    </button>
  )
}
