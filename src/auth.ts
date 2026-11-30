/**
 * 인증.
 * - 실제 BE: Google 로그인(knu.ac.kr 계정) → POST /api/v1/auth/google → 가입 전이면 닉네임으로 /auth/signup
 * - 목 모드: 아이디/비밀번호 폼 (비밀번호가 "fail"이면 실패 화면 확인용)
 */
import { ApiError, request, USE_MOCK } from './api'
import { clearSession, saveSession, type Session } from './session'

export { getSession, type Session } from './session'

export class AuthError extends Error {}

export const GOOGLE_CLIENT_ID: string | undefined = import.meta.env.VITE_GOOGLE_CLIENT_ID
/** Google 로그인 화면을 쓸지 (실제 BE + 클라이언트 ID가 있을 때) */
export const USE_GOOGLE_LOGIN = !USE_MOCK && !!GOOGLE_CLIENT_ID

interface AuthUser {
  id: number
  nickname: string
}
type AuthResponse = { registered: true; accessToken: string; user: AuthUser } | { registered: false; signupToken: string }

export type GoogleLoginResult = { registered: true; session: Session } | { registered: false; signupToken: string }

const toSession = (r: { accessToken: string; user: AuthUser }): Session => {
  const s = { userId: String(r.user.id), name: r.user.nickname, token: r.accessToken }
  saveSession(s)
  return s
}

const authError = (e: unknown) => (e instanceof ApiError ? new AuthError(e.message) : new AuthError('네트워크 오류가 발생했어요. 잠시 후 다시 시도해 주세요'))

/** Google ID 토큰(credential)으로 로그인. 가입 전이면 signupToken을 돌려줌 */
export async function loginWithGoogle(credential: string): Promise<GoogleLoginResult> {
  try {
    const r = await request<AuthResponse>('/api/v1/auth/google', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ credential }),
    })
    return r.registered ? { registered: true, session: toSession(r) } : { registered: false, signupToken: r.signupToken }
  } catch (e) {
    throw authError(e)
  }
}

/** 닉네임(2~20자)으로 가입 → 바로 로그인 */
export async function signup(signupToken: string, nickname: string): Promise<Session> {
  try {
    const r = await request<{ accessToken: string; user: AuthUser }>('/api/v1/auth/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ signupToken, nickname }),
    })
    return toSession(r)
  } catch (e) {
    throw authError(e)
  }
}

/** 목 모드 로그인 */
export async function loginWithKnu(id: string, password: string): Promise<Session> {
  await new Promise((r) => setTimeout(r, 700))
  if (password === 'fail') throw new AuthError('계정 정보를 확인하고 다시 시도하세요')
  const session: Session = { userId: id, name: id.split('@')[0] }
  saveSession(session)
  return session
}

export function logout() {
  clearSession()
}
