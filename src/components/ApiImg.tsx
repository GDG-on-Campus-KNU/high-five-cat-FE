import { useEffect, useState } from 'react'
import { API_BASE, authedFetch } from '../api'

/** 도감 사진(/api/v1/encyclopedia/{id})은 Authorization 헤더가 필요해서 <img src>로 바로 못 씀 → blob URL로 받아 둠 */
const cache = new Map<string, Promise<string>>()
const needsAuth = (src: string) => src.startsWith(`${API_BASE}/api/v1/encyclopedia/`)

function load(src: string): Promise<string> {
  let p = cache.get(src)
  if (!p) {
    p = authedFetch(src.slice(API_BASE.length))
      .then((r) => r.blob())
      .then((b) => URL.createObjectURL(b))
    p.catch(() => cache.delete(src)) // 실패하면 다음에 다시 시도
    cache.set(src, p)
  }
  return p
}

export function useImageSrc(src?: string): string | undefined {
  const [url, setUrl] = useState(() => (src && !needsAuth(src) ? src : undefined))
  useEffect(() => {
    if (!src) return setUrl(undefined)
    if (!needsAuth(src)) return setUrl(src)
    let alive = true
    setUrl(undefined)
    load(src)
      .then((u) => alive && setUrl(u))
      .catch(() => {})
    return () => {
      alive = false
    }
  }, [src])
  return url
}

/** 사진이 준비되기 전·실패 시엔 아무것도 그리지 않음 (부모의 회색 자리가 보임) */
export default function ApiImg({ src, alt = '' }: { src?: string; alt?: string }) {
  const url = useImageSrc(src)
  return url ? <img src={url} alt={alt} /> : null
}
