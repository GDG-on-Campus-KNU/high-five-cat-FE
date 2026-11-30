/** 개발용: 목 AI 판별 결과를 고정 (위젯에서 선택). 'auto'면 업로드 번호에 따라 돌아가며 나옴 */
import { useSyncExternalStore } from 'react'

export type AiMode = 'auto' | 'matched' | 'candidates' | 'failed'
export const AI_MODES: { id: AiMode; label: string }[] = [
  { id: 'auto', label: '자동' },
  { id: 'matched', label: '기존 개체' },
  { id: 'candidates', label: '후보 제시' },
  { id: 'failed', label: '인식 실패' },
]

const KEY = 'mannanyang.dev.aiMode'
const listeners = new Set<() => void>()
let current: AiMode = (() => {
  try {
    return (sessionStorage.getItem(KEY) as AiMode) || 'auto'
  } catch {
    return 'auto'
  }
})()

export const getAiMode = () => current
export function setAiMode(m: AiMode) {
  current = m
  try {
    sessionStorage.setItem(KEY, m)
  } catch {
    /* noop */
  }
  listeners.forEach((l) => l())
}
export const useAiMode = () =>
  useSyncExternalStore(
    (cb) => {
      listeners.add(cb)
      return () => listeners.delete(cb)
    },
    getAiMode,
  )
