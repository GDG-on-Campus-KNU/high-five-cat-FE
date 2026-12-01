import { useNavigate, useParams } from 'react-router'
import { fetchRecognition } from '../../api'
import ApiImg from '../../components/ApiImg'
import AppShell from '../../components/AppShell'
import BigPhotoFrame from '../../components/BigPhotoFrame'
import ChoiceRow from '../../components/ChoiceRow'
import PageHeader from '../../components/PageHeader'
import WarningNote from '../../components/WarningNote'
import { useLoad } from '../../hooks/useLoad'
import { getCaptured } from '../../photoStore'
import { josa } from '../../utils/josa'
import RecognitionFailedPage from './RecognitionFailedPage'

/**
 * 2.2.2 AI 판별 결과 (기존 개체), 실패면 2.2.5.
 * BE는 업로드 응답에서 바로 개체를 판별하므로 여기선 그 개체의 이름·사진만 불러온다.
 */
export default function AiResultPage() {
  const id = Number(useParams().sightingId)
  const navigate = useNavigate()
  const photo = getCaptured(id)
  const { data: result, error } = useLoad(() => fetchRecognition(id), [id])

  if (result?.status === 'failed') return <RecognitionFailedPage />

  return (
    <AppShell pattern="none" withNav>
      <PageHeader title="AI 판별 결과" onBack={() => navigate('/capture')} />
      <div className="result">
        <BigPhotoFrame src={photo?.url} alt="촬영한 사진" />

        {error ? (
          <p className="result-title t-body">판별 결과를 불러오지 못했어요. 잠시 후 다시 시도해 주세요.</p>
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
