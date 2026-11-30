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
