import KnuPawLogo from './KnuPawLogo'

interface Props {
  /** true가 되면 페이드아웃 후 onExited 호출 */
  leaving: boolean
  onExited: () => void
}

/** 로딩 화면: 메인 배경 + 고양이 꼬리(Sub1) 곡선 + 로고 */
export default function SplashScreen({ leaving, onExited }: Props) {
  return (
    <div
      className={`splash${leaving ? ' leaving' : ''}`}
      role="status"
      aria-live="polite"
      onTransitionEnd={(e) => leaving && e.target === e.currentTarget && onExited()}
    >
      <svg className="splash-tails" viewBox="0 0 454 960" preserveAspectRatio="xMidYMid slice" aria-hidden>
        <g fill="none" stroke="var(--sub1)" strokeLinecap="round">
          {/* 위쪽 꼬리: 왼쪽 위에서 오른쪽으로 말려 둥글게 끝남 */}
          <path d="M -120 15 C 80 25 230 45 292 108" strokeWidth="176" />
          {/* 아래쪽 꼬리: 왼쪽 중간에서 오른쪽 아래로 크게 휘어짐 */}
          <path d="M -80 545 C 90 745 300 845 560 870" strokeWidth="205" strokeLinecap="butt" />
        </g>
      </svg>

      <div className="splash-center">
        <KnuPawLogo />
        <h1 className="splash-title">만나냥</h1>
        <p className="t-caption">오늘은 어떤 동물 친구를 만나냥?</p>
      </div>

      <p className="splash-loading t-body">
        LOADING
        <span className="splash-dots" aria-hidden>
          <i>•</i>
          <i>•</i>
          <i>•</i>
        </span>
      </p>
    </div>
  )
}
