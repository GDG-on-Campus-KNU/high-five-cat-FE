import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { ApiError, fetchRecognition } from '../../api'
import ApiImg from '../../components/ApiImg'
import AppShell from '../../components/AppShell'
import BigPhotoFrame from '../../components/BigPhotoFrame'
import ChoiceRow from '../../components/ChoiceRow'
import PageHeader from '../../components/PageHeader'
import WarningNote from '../../components/WarningNote'
import { useLoad } from '../../hooks/useLoad'
import { getCaptured, getPendingUpload } from '../../photoStore'
import { josa } from '../../utils/josa'
import RecognitionFailedPage from './RecognitionFailedPage'

/**
 * 2.2.2 AI 판별 결과 (기존 개체), 실패면 2.2.5.
 * - 음수 ID: 셔터 직후 임시 화면. 찍은 사진을 보여주며 업로드·AI 판별을 기다리고, 끝나면 실제 imageId 주소로 바꿈
 * - 양수 ID: 업로드 완료. 판별된 개체의 이름·사진을 불러옴
 */
export default function AiResultPage() {
  const id = Number(useParams().sightingId)
  const navigate = useNavigate()
  const photo = getCaptured(id)
  const [failed, setFailed] = useState(false)
  const [uploadError, setUploadError] = useState<string | null>(null)
  const { data: result, error } = useLoad(() => (id > 0 ? fetchRecognition(id) : Promise.resolve(null)), [id])

  // 업로드 기다리기 (임시 ID일 때)
  useEffect(() => {
    if (id > 0) return
    const upload = getPendingUpload(id)
    if (!upload) return void navigate('/capture', { replace: true }) // 새로고침 등으로 사라짐
    let alive = true
    upload
      .then((res) => alive && navigate(`/capture/${res.sighting_id}`, { replace: true }))
      .catch((e) => {
        if (!alive) return
        if (e instanceof ApiError && e.code === 'RECOGNITION_FAILED') return setFailed(true)
        if (e instanceof ApiError && e.code === 'LOCATION_CHECK_FAILED') return navigate('/gps', { replace: true })
        setUploadError(e instanceof ApiError ? e.message : '사진을 올리지 못했어요. 네트워크를 확인하고 다시 촬영해 주세요')
      })
    return () => {
      alive = false
    }
  }, [id, navigate])

  if (failed || result?.status === 'failed') return <RecognitionFailedPage />

  const retry = () => navigate('/capture', { replace: true })

  return (
    <AppShell pattern="none" withNav>
      <PageHeader title="AI 판별 결과" onBack={retry} />
      <div className="result">
        <BigPhotoFrame src={photo?.url} alt="촬영한 사진" />

        {uploadError || error ? (
          <>
            <p className="result-title t-body" role="alert">
              {uploadError ?? '판별 결과를 불러오지 못했어요. 잠시 후 다시 시도해 주세요.'}
            </p>
            <button className="auth-submit t-subtitle result-retry" onClick={retry}>
              다시 촬영하기
            </button>
          </>
        ) : !result ? (
          <p className="result-title t-body" role="status">
            <span className="ai-chip">AI 분석</span>
            어떤 친구인지 확인하고 있어요...
          </p>
        ) : (
          <>
            <p className="result-title t-body">
              <span className="ai-chip">AI 분석</span>
              {josa(result.animal.name, '을', '를')} 다시 만났어요!
            </p>
            <div className="choices">
              <ChoiceRow
                leading={
                  <span className="choice-avatar">
                    <ApiImg src={result.animal.photoUrl} />
                  </span>
                }
                title={result.animal.name}
                description="동물 친구를 다시 만나러 가볼까요?"
                onClick={() => navigate(`/capture/${id}/existing/${result.animal.id}`)}
              />
            </div>
          </>
        )}

        <WarningNote />
      </div>
    </AppShell>
  )
}
