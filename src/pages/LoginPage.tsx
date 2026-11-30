import KnuPawLogo from '../components/KnuPawLogo'

/** 1.1 경북대 로그인 → 버튼을 누르면 1.1.1 계정 인증으로 이동 */
export default function LoginPage({ onStart }: { onStart: () => void }) {
  return (
    <div className="login">
      <svg className="login-tail" viewBox="0 0 547 1190" preserveAspectRatio="xMidYMax slice" aria-hidden>
        {/* 고양이 꼬리: 오른쪽 위에서 왼쪽 아래로 감기는 초승달 밴드 */}
        <path d="M 547 525 C 530 770 330 960 0 955 L 0 1165 C 240 1172 430 1085 547 965 Z" fill="var(--sub1)" />
      </svg>

      <div className="login-hero">
        <KnuPawLogo width={152} />
        <h1 className="login-title">캠퍼스의 동물을 함께 기록해요</h1>
        <p className="t-body">KNU 계정으로 시작할 수 있어요</p>
      </div>

      <div className="login-actions">
        <button className="login-btn glass t-subtitle" onClick={onStart}>
          KNU 계정으로 로그인
        </button>
        <p className="t-body login-note">학교 계정 인증 후 서비스를 이용할 수 있습니다.</p>
      </div>
    </div>
  )
}
