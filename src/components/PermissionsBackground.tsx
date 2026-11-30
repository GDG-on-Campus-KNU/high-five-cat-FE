/** 1.1.1.3 접근 권한 배경: 왼쪽에서 아래로 휘어 내려가는 꼬리 (402px 프레임 기준) */
export default function PermissionsBackground() {
  return (
    <svg className="auth-bg" width="402" height="874" aria-hidden>
      <path d="M -140 330 Q 180 470 252 900" fill="none" stroke="var(--sub1)" strokeWidth="160" />
    </svg>
  )
}
