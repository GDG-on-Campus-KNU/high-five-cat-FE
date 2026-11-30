import { useState, type FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router'
import { ApiError, registerAnimal } from '../../api'
import AppShell from '../../components/AppShell'
import { josa } from '../../utils/josa'
import BigPhotoFrame from '../../components/BigPhotoFrame'
import PageHeader from '../../components/PageHeader'
import { useMain } from '../../layouts/MainLayout'
import { getCaptured } from '../../photoStore'

/** 2.2.3 도감 등록 (신규) */
export default function RegisterNewPage() {
  const id = Number(useParams().sightingId)
  const navigate = useNavigate()
  const { showToast } = useMain()
  const photo = getCaptured(id)
  const [name, setName] = useState('')
  const [foundLocation, setFoundLocation] = useState(photo?.zoneName ?? '')
  const [status, setStatus] = useState('')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return setError('이름을 입력해 주세요')
    setPending(true)
    setError(null)
    try {
      const a = await registerAnimal(id, { name: name.trim(), foundLocation: foundLocation.trim(), status: status.trim() })
      showToast(`${josa(a.name, '을', '를')} 도감에 등록했어요! 🐾`)
      navigate('/', { replace: true })
    } catch (err) {
      setError(err instanceof ApiError ? err.message : '등록에 실패했어요. 잠시 후 다시 시도해 주세요')
      setPending(false)
    }
  }

  return (
    <AppShell pattern="none" withNav>
      <PageHeader title="새 친구 등록" onBack={() => navigate(-1)} />
      <form className="result" onSubmit={submit} noValidate>
        <BigPhotoFrame src={photo?.url} alt="촬영한 사진" />
        <div className="register-intro">
          <h2 className="t-title">처음 만난 친구인가요?</h2>
          <p className="t-caption">이름과 발견 정보를 남겨 주세요</p>
        </div>
        <div className="register-fields">
          <input className="field glass" placeholder="이름 입력" aria-label="이름" value={name} onChange={(e) => setName(e.target.value)} maxLength={20} />
          <input className="field glass" placeholder="발견 위치" aria-label="발견 위치" value={foundLocation} onChange={(e) => setFoundLocation(e.target.value)} maxLength={40} />
          <input className="field glass" placeholder="상태 입력" aria-label="상태" value={status} onChange={(e) => setStatus(e.target.value)} maxLength={60} />
          {error && (
            <p className="field-error glass" role="alert">
              {error}
            </p>
          )}
        </div>
        <button className="auth-submit t-subtitle register-submit" type="submit" disabled={pending}>
          {pending ? '등록 중...' : '동물 도감에 등록'}
        </button>
      </form>
    </AppShell>
  )
}
