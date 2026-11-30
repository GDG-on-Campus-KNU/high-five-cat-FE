/** 2.2 사진 촬영 배경: 오른쪽 위에서 왼쪽 아래로 내려가는 꼬리 (402×874 기준, 시안에 겹쳐 맞춤) */
export function CaptureBackground() {
  return (
    <svg className="auth-bg" width="402" height="874" aria-hidden>
      <path d="M 470 40 C 380 420 230 690 -60 790" fill="none" stroke="var(--sub1)" strokeWidth="190" />
    </svg>
  )
}

/** 2.2.5 인식 실패 배경: 아래쪽 꼬리 덩어리 */
export function FailedBackground() {
  return (
    <svg className="auth-bg" width="402" height="874" aria-hidden>
      <path d="M 100 900 C 120 640 330 600 470 640" fill="none" stroke="var(--sub1)" strokeWidth="200" strokeLinecap="round" />
    </svg>
  )
}

/** 2.5 마이페이지 · 관심 개체: 왼쪽 위에서 내려오는 꼬리 덩어리 */
export function MyBackground() {
  return (
    <svg className="auth-bg" width="402" height="874" aria-hidden>
      <path d="M -40 150 C 120 170 190 300 160 470 C 140 580 70 620 -60 640" fill="none" stroke="var(--sub1)" strokeWidth="150" strokeLinecap="round" />
    </svg>
  )
}

/** 2.6 알림 · 알림 설정: 오른쪽 아래에서 올라오는 꼬리 */
export function NoticeBackground() {
  return (
    <svg className="auth-bg" width="402" height="874" aria-hidden>
      <path d="M 480 330 C 330 470 260 640 300 920" fill="none" stroke="var(--sub1)" strokeWidth="190" />
    </svg>
  )
}

/** 2.7 GPS 범위 안내: 오른쪽 가장자리를 따라 내려가는 꼬리 */
export function GpsBackground() {
  return (
    <svg className="auth-bg" width="402" height="874" aria-hidden>
      <path d="M 470 320 C 360 520 300 700 330 920" fill="none" stroke="var(--sub1)" strokeWidth="130" />
    </svg>
  )
}
