import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { ApiError, fetchRecognition, identifySighting, type Animal } from '../../api'
import AppShell from '../../components/AppShell'
import BigPhotoFrame from '../../components/BigPhotoFrame'
import PageHeader from '../../components/PageHeader'
import { useMain } from '../../layouts/MainLayout'
import { getCaptured } from '../../photoStore'

const fmtDate = (d: Date) => `${d.getFullYear()}.${d.getMonth() + 1}.${d.getDate()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`

/** 2.2.4 기존 개체 → 이 친구의 도감에 사진 추가 */
export default function AddToExistingPage() {
  const params = useParams()
  const id = Number(params.sightingId)
  const animalId = Number(params.animalId)
  const navigate = useNavigate()
  const { showToast } = useMain()
  const photo = getCaptured(id)
  const [animal, setAnimal] = useState<Animal | null>(null)
  const [pending, setPending] = useState(false)

  // 선택한 개체 정보 (판별 결과에서 다시 찾음)
  useEffect(() => {
    fetchRecognition(id).then((r) => {
      const list = r.status === 'matched' ? [r.animal] : r.status === 'candidates' ? r.candidates : []
      setAnimal(list.find((a) => a.id === animalId) ?? null)
    })
  }, [id, animalId])

  const submit = async () => {
    setPending(true)
    try {
      await identifySighting(id, animalId)
      showToast(`${animal?.name ?? '친구'}의 도감에 사진을 추가했어요! 🐾`)
      navigate('/', { replace: true })
    } catch (e) {
      showToast(e instanceof ApiError ? e.message : '사진 추가에 실패했어요. 잠시 후 다시 시도해 주세요')
      setPending(false)
    }
  }

  return (
    <AppShell pattern="none" withNav>
      <PageHeader title="기존 친구 사진 추가" onBack={() => navigate(-1)} />
      <div className="result">
        <BigPhotoFrame src={photo?.url} alt="촬영한 사진" />
        <div className="register-intro">
          <h2 className="t-title">{animal ? `${animal.name} • ${animal.species}` : '...'}</h2>
          <p className="t-caption">선택한 개체</p>
        </div>
        <dl className="register-fields readonly">
          <div className="field glass">
            <dt>목격 위치</dt>
            <dd>{photo?.zoneName ?? '-'}</dd>
          </div>
          <div className="field glass">
            <dt>촬영 일자</dt>
            <dd>{photo ? fmtDate(photo.capturedAt) : '-'}</dd>
          </div>
        </dl>
        <button className="auth-submit t-subtitle register-submit" onClick={submit} disabled={pending || !animal}>
          {pending ? '추가 중...' : '이 친구의 도감에 사진 추가'}
        </button>
      </div>
    </AppShell>
  )
}
