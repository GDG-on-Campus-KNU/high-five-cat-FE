import { useState, type FormEvent } from 'react'
import { AuthError, loginWithKnu, type Session } from '../auth'
import AppShell from '../components/AppShell'
import PageHeader from '../components/PageHeader'

interface Props {
  onBack: () => void
  onSuccess: (s: Session) => void
}

/** 1.1.1 계정 인증 (실패 상태 포함) */
export default function AuthPage({ onBack, onSuccess }: Props) {
  const [id, setId] = useState('')
  const [password, setPassword] = useState('')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (!id.trim() || !password) return setError('학교 이메일/아이디와 비밀번호를 입력해 주세요')
    setPending(true)
    setError(null)
    try {
      onSuccess(await loginWithKnu(id.trim(), password))
    } catch (err) {
      setError(err instanceof AuthError ? err.message : '네트워크 오류가 발생했어요. 잠시 후 다시 시도해 주세요')
      setPending(false)
    }
  }

  return (
    <AppShell pattern="auth">
      <PageHeader title="계정 인증" onBack={onBack} />

      <form className="auth" onSubmit={submit} noValidate>
        <div className="auth-intro">
          <h2 className="t-title">학교 계정 인증</h2>
          <p className="t-caption">KNU 구성원 인증이 필요합니다</p>
        </div>

        <div className="auth-fields">
          <input
            className="field glass"
            type="text"
            inputMode="email"
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            placeholder="학교 이메일 / 아이디"
            aria-label="학교 이메일 또는 아이디"
            value={id}
            onChange={(e) => setId(e.target.value)}
            aria-invalid={!!error}
          />
          <input
            className="field glass"
            type="password"
            autoComplete="current-password"
            placeholder="비밀번호"
            aria-label="비밀번호"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            aria-invalid={!!error}
          />
          {error && (
            <p className="field-error glass" role="alert">
              {error}
            </p>
          )}
        </div>

        <button className="auth-submit t-subtitle" type="submit" disabled={pending}>
          {pending ? '인증 중...' : 'KNU 계정으로 로그인'}
        </button>
      </form>
    </AppShell>
  )
}
