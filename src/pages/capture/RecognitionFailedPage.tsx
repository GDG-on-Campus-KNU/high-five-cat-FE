import { useNavigate } from 'react-router'
import AppShell from '../../components/AppShell'
import PageHeader from '../../components/PageHeader'

/** 2.2.5 인식 실패 */
export default function RecognitionFailedPage() {
  const navigate = useNavigate()
  return (
    <AppShell pattern="failed" withNav>
      <PageHeader title="인식 실패" onBack={() => navigate('/capture')} />
      <div className="failed">
        <div className="failed-mark" aria-hidden>
          ?
        </div>
        <h2 className="t-title">동물을 인식하지 못했어요</h2>
        <p className="t-caption">
          동물이 선명하게 보이도록
          <br />
          다시 촬영해주세요
        </p>
        <button className="auth-submit t-subtitle failed-retry" onClick={() => navigate('/capture', { replace: true })}>
          다시 촬영하기
        </button>
      </div>
    </AppShell>
  )
}
