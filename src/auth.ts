/**
 * 인증 (1주차: 목). 2주차에 KNU 계정 연동으로 loginWithKnu 내부만 교체.
 * 비밀번호는 어디에도 저장하지 않는다.
 */
export interface Session {
  userId: string
  name: string
}

export class AuthError extends Error {}

const KEY = 'mannanyang.session'

export function getSession(): Session | null {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? 'null')
  } catch {
    return null
  }
}

/**
 * 목 규칙: 비밀번호가 "fail"이면 실패 (실패 화면 확인용), 그 외엔 성공.
 */
export async function loginWithKnu(id: string, password: string): Promise<Session> {
  // TODO(2주차): BE 인증 API 호출 → 세션/토큰 발급
  await new Promise((r) => setTimeout(r, 700))
  if (password === 'fail') throw new AuthError('계정 정보를 확인하고 다시 시도하세요')

  const session: Session = { userId: id, name: id.split('@')[0] }
  try {
    localStorage.setItem(KEY, JSON.stringify(session))
  } catch {
    /* 저장 실패 시 이번 세션만 유지 */
  }
  return session
}

export function logout() {
  try {
    localStorage.removeItem(KEY)
  } catch {
    /* noop */
  }
}
