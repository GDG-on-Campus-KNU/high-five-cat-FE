/**
 * 1.1.1 계정 인증 배경 (Figma "배경 패턴" 2개, 402px 프레임 기준 px 좌표)
 * - 꼬리: 중심선 범위 362×416.95 @ (left -103, top 136), stroke 155 (Center), Sub1
 *   Figma 패널 값만으론 곡선 모양이 안 나와서, 시안과 겹쳐 보며 중심선을 맞춤
 * - 원: 149×149 @ (left 318, top 238), Sub1
 */
export default function AuthBackground() {
  return (
    <svg className="auth-bg" width="402" height="874" aria-hidden>
      <path
        d="M 259 168 C 218 124 140 112 88 140 C 20 178 -85 330 -103 553"
        fill="none"
        stroke="var(--sub1)"
        strokeWidth="155"
        strokeLinecap="round"
      />
      <circle cx="392.5" cy="312.5" r="74.5" fill="var(--sub1)" />
    </svg>
  )
}
