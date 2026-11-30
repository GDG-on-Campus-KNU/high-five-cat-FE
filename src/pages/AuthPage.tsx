import { useState, type FormEvent } from 'react'
import { USE_MOCK } from '../api'
import { AuthError, loginWithGoogle, loginWithKnu, signup, USE_GOOGLE_LOGIN, type Session } from '../auth'
import AppShell from '../components/AppShell'
import GoogleLoginButton from '../components/GoogleLoginButton'
import PageHeader from '../components/PageHeader'

interface Props {
  onBack: () => void
  onSuccess: (s: Session) => void
}

const errMsg = (e: unknown) => (e instanceof AuthError ? e.message : '네트워크 오류가 발생했어요. 잠시 후 다시 시도해 주세요')

/** 1.1.1 계정 인증 (실패 상태 포함). 실제 BE는 Google(knu.ac.kr) 로그인 → 가입 전이면 닉네임 */
export default function AuthPage(props: Props) {
  return (
    <AppShell pattern="auth">
      <PageHeader title="계정 인증" onBack={props.onBack} />
      {USE_GOOGLE_LOGIN ? <GoogleAuth {...props} /> : USE_MOCK ? <MockAuth {...props} /> : <MissingClientId />}
    </AppShell>
  )
}

function GoogleAuth({ onSuccess }: Props) {
  const [signupToken, setSignupToken] = useState<string | null>(null)
  const [nickname, setNickname] = useState('')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const onCredential = async (credential: string) => {
    setPending(true)
    setError(null)
    try {
      const r = await loginWithGoogle(credential)
      if (r.registered) return onSuccess(r.session)
      setSignupToken(r.signupToken)
    } catch (e) {
      setError(errMsg(e))
    }
    setPending(false)
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    const name = nickname.trim()
    if (name.length < 2 || name.length > 20) return setError('닉네임은 2~20자로 입력해 주세요')
    setPending(true)
    setError(null)
    try {
      onSuccess(await signup(signupToken!, name))
    } catch (err) {
      setError(errMsg(err))
      // 가입 토큰(10분)이 만료되면 처음부터
      if (err instanceof AuthError && err.message.includes('처음부터')) setSignupToken(null)
      setPending(false)
    }
  }

  if (signupToken) {
    return (
      <form className="auth" onSubmit={submit} noValidate>
        <div className="auth-intro">
          <h2 className="t-title">닉네임 정하기</h2>
          <p className="t-caption">랭킹과 기록에 표시될 이름이에요 (2~20자)</p>
        </div>
        <div className="auth-fields">
          <input
            className="field glass"
            placeholder="닉네임"
            aria-label="닉네임"
            value={nickname}
            maxLength={20}
            onChange={(e) => setNickname(e.target.value)}
            aria-invalid={!!error}
            autoFocus
          />
          {error && (
            <p className="field-error glass" role="alert">
              {error}
            </p>
          )}
        </div>
        <button className="auth-submit t-subtitle" type="submit" disabled={pending}>
          {pending ? '가입 중...' : '시작하기'}
        </button>
      </form>
    )
  }

  return (
    <div className="auth">
      <div className="auth-intro">
        <h2 className="t-title">학교 계정 인증</h2>
        <p className="t-caption">경북대학교 Google 계정(@knu.ac.kr)으로 로그인해 주세요</p>
      </div>
      <div className="auth-fields">
        <GoogleLoginButton onCredential={onCredential} onError={setError} />
        {pending && <p className="t-body google-pending">인증 중...</p>}
        {error && (
          <p className="field-error glass" role="alert">
            {error}
          </p>
        )}
      </div>
    </div>
  )
}

function MockAuth({ onSuccess }: Props) {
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
      setError(errMsg(err))
      setPending(false)
    }
  }

  return (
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
  )
}

/** 실제 BE 모드인데 Google 클라이언트 ID가 없을 때 (설정 누락 안내) */
function MissingClientId() {
  return (
    <div className="auth">
      <p className="field-error glass" role="alert">
        로그인 설정이 없어요. .env.local에 VITE_GOOGLE_CLIENT_ID를 넣어 주세요
      </p>
    </div>
  )
}
