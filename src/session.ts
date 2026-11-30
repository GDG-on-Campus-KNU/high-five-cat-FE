/**
 * 로그인 세션 저장소. 비밀번호·Google 토큰은 저장하지 않고 서비스 액세스 토큰(7일)만 보관한다.
 */
export interface Session {
  userId: string
  name: string // 닉네임
  /** BE 서비스 액세스 토큰 (목 모드에선 없음) */
  token?: string
}

const KEY = 'mannanyang.session'

export function getSession(): Session | null {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? 'null')
  } catch {
    return null
  }
}

export function saveSession(s: Session) {
  try {
    localStorage.setItem(KEY, JSON.stringify(s))
  } catch {
    /* 저장 실패 시 이번 세션만 유지 */
  }
}

export function clearSession() {
  try {
    localStorage.removeItem(KEY)
  } catch {
    /* noop */
  }
}

export const getToken = () => getSession()?.token
