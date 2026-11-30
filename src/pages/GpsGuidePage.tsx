import { useEffect, useRef } from 'react'
import { useNavigate } from 'react-router'
import AppShell from '../components/AppShell'
import { PawPinIcon } from '../components/icons'
import PageHeader from '../components/PageHeader'
import { useMain } from '../layouts/MainLayout'

/** 2.7 GPS 범위 안내: 캠퍼스 밖이면 촬영 대신 이 화면. 다시 확인해서 캠퍼스 안이면 촬영으로 */
export default function GpsGuidePage() {
  const navigate = useNavigate()
  const { geo, onCampus, showToast, showDeniedGuide } = useMain()
  const checking = useRef(false)

  // "다시 확인"을 누른 뒤 위치 결과가 오면 판단
  useEffect(() => {
    if (!checking.current || geo.status !== 'ready') return
    checking.current = false
    if (onCampus) navigate('/capture', { replace: true })
    else showToast('아직 캠퍼스 밖이에요. 경북대학교 캠퍼스 안에서 다시 시도해 주세요')
  }, [geo.status, geo.position, onCampus, navigate, showToast])

  const recheck = () => {
    if (geo.status === 'denied') return showDeniedGuide()
    if (geo.status === 'ready') {
      if (onCampus) return navigate('/capture', { replace: true })
      return showToast('아직 캠퍼스 밖이에요. 경북대학교 캠퍼스 안에서 다시 시도해 주세요')
    }
    checking.current = true
    geo.start()
    showToast('위치를 확인하고 있어요...')
  }

  return (
    <AppShell withNav pattern="gps">
      <PageHeader title="캠퍼스 위치 확인" onBack={() => navigate('/', { replace: true })} />
      <div className="failed gps">
        <div className="failed-mark" aria-hidden>
          <PawPinIcon size={60} />
        </div>
        <h2 className="t-subtitle">현재 위치를 확인해 주세요</h2>
        <p className="t-caption">
          경북대학교 캠퍼스 내에서
          <br />
          동물 발견 정보가 등록됩니다
        </p>
        <div className="gps-card">
          <p className="t-subtitle">위치 기반 서비스</p>
          <p className="t-caption">
            GPS가 허용 범위를 벗어나면
            <br />
            안내 메시지가 표시됩니다
          </p>
        </div>
        <button className="auth-submit t-subtitle failed-retry" onClick={recheck}>
          현재 위치 다시 확인
        </button>
      </div>
    </AppShell>
  )
}
