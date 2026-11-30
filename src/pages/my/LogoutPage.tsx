import { useNavigate } from 'react-router'
import KnuPawLogo from '../../components/KnuPawLogo'

/** 2.5 로그아웃 확인 (하단 네비 없는 전체 화면) */
export default function LogoutPage({ onLogout }: { onLogout: () => void }) {
  const navigate = useNavigate()
  return (
    <div className="login logout">
      <svg className="login-tail" viewBox="0 0 402 874" preserveAspectRatio="xMidYMax slice" aria-hidden>
        <path d="M 402 400 C 390 620 250 730 0 720 L 0 874 L 402 874 Z" fill="var(--sub1)" />
      </svg>

      <div className="login-hero">
        <KnuPawLogo width={152} />
        <h1 className="t-subtitle logout-title">로그아웃 하시겠습니까</h1>
      </div>

      <div className="login-actions logout-actions">
        <button
          className="logout-btn t-subtitle"
          onClick={() => {
            onLogout()
            navigate('/login', { replace: true })
          }}
        >
          로그아웃
        </button>
        <button className="btn-outline logout-cancel t-subtitle" onClick={() => navigate(-1)}>
          취소
        </button>
      </div>
    </div>
  )
}
