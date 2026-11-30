import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { fetchRecognition, type Recognition } from '../../api'
import ApiImg from '../../components/ApiImg'
import AppShell from '../../components/AppShell'
import { josa } from '../../utils/josa'
import BigPhotoFrame from '../../components/BigPhotoFrame'
import ChoiceRow from '../../components/ChoiceRow'
import { CircledNumber } from '../../components/icons'
import PageHeader from '../../components/PageHeader'
import WarningNote from '../../components/WarningNote'
import { getCaptured } from '../../photoStore'
import RecognitionFailedPage from './RecognitionFailedPage'

const POLL_MS = 1000

/** 2.2.2 AI 판별 결과 (기존 개체 / 후보 제시), 실패면 2.2.5 */
export default function AiResultPage() {
  const id = Number(useParams().sightingId)
  const navigate = useNavigate()
  const photo = getCaptured(id)
  const [result, setResult] = useState<Recognition>({ status: 'pending' })
  const [error, setError] = useState(false)

  // 분석이 끝날 때까지 폴링
  useEffect(() => {
    let stop = false
    let timer: ReturnType<typeof setTimeout>
    const poll = () =>
      fetchRecognition(id)
        .then((r) => {
          if (stop) return
          setResult(r)
          if (r.status === 'pending') timer = setTimeout(poll, POLL_MS)
        })
        .catch(() => !stop && setError(true))
    poll()
    return () => {
      stop = true
      clearTimeout(timer)
    }
  }, [id])

  if (result.status === 'failed') return <RecognitionFailedPage />

  const toExisting = (animalId: number) => navigate(`/capture/${id}/existing/${animalId}`)

  return (
    <AppShell pattern="none" withNav>
      <PageHeader title="AI 판별 결과" onBack={() => navigate('/capture')} />
      <div className="result">
        <BigPhotoFrame src={photo?.url} alt="촬영한 사진" />

        {error ? (
          <p className="result-title t-body">판별 결과를 불러오지 못했어요. 잠시 후 다시 시도해 주세요.</p>
        ) : result.status === 'pending' ? (
          <p className="result-title t-body" role="status">
            <span className="ai-chip">AI 분석</span>
            어떤 친구인지 확인하고 있어요...
          </p>
        ) : result.status === 'matched' ? (
          <>
            <p className="result-title t-body">
              <span className="ai-chip">AI 분석</span>
              {josa(result.animal.name, '을', '를')} 다시 만났어요!
            </p>
            <div className="choices">
              <ChoiceRow
                leading={<span className="choice-avatar"><ApiImg src={result.animal.photoUrl} /></span>}
                title={result.animal.name}
                description="동물 친구를 다시 만나러 가볼까요?"
                onClick={() => toExisting(result.animal.id)}
              />
            </div>
          </>
        ) : (
          <>
            <p className="result-title t-body">
              <span className="ai-chip">AI 분석</span>
              유사한 동물을 찾았어요
            </p>
            <div className="choices">
              {result.candidates.map((c, i) => (
                <ChoiceRow
                  key={c.id}
                  leading={<CircledNumber n={i + 1} />}
                  title={c.name}
                  description={i === 0 ? '일치 가능성이 높은 기존 개체' : '도감에 등록된 기존 개체'}
                  highlighted={i === 0}
                  onClick={() => toExisting(c.id)}
                />
              ))}
              <ChoiceRow
                leading={<CircledNumber n={result.candidates.length + 1} />}
                title="처음 보는 친구"
                description="신규 개체로 등록"
                onClick={() => navigate(`/capture/${id}/new`)}
              />
            </div>
          </>
        )}

        <WarningNote />
      </div>
    </AppShell>
  )
}
