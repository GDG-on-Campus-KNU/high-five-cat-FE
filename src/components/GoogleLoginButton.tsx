import { useEffect, useRef, useState } from 'react'
import { GOOGLE_CLIENT_ID } from '../auth'

interface GoogleId {
  initialize: (o: { client_id: string; callback: (r: { credential: string }) => void; hd?: string; ux_mode?: 'popup' }) => void
  renderButton: (el: HTMLElement, o: Record<string, unknown>) => void
}
declare global {
  interface Window {
    google?: { accounts: { id: GoogleId } }
  }
}

let gsi: Promise<GoogleId> | null = null
/** Google Identity Services 스크립트 (한 번만 로드) */
function loadGsi(): Promise<GoogleId> {
  gsi ??= new Promise((resolve, reject) => {
    const s = document.createElement('script')
    s.src = 'https://accounts.google.com/gsi/client'
    s.async = true
    s.onload = () => (window.google ? resolve(window.google.accounts.id) : reject(new Error('gsi')))
    s.onerror = () => {
      gsi = null
      reject(new Error('gsi'))
    }
    document.head.appendChild(s)
  })
  return gsi
}

/**
 * Google 공식 로그인 버튼 (ID 토큰 방식은 Google이 그려 주는 버튼을 써야 함).
 * hd=knu.ac.kr 로 학교 계정을 먼저 보여주고, 최종 확인은 BE가 한다.
 */
export default function GoogleLoginButton({ onCredential, onError }: { onCredential: (c: string) => void; onError: (msg: string) => void }) {
  const box = useRef<HTMLDivElement>(null)
  const cb = useRef(onCredential)
  cb.current = onCredential
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let alive = true
    loadGsi()
      .then((id) => {
        if (!alive || !box.current) return
        id.initialize({ client_id: GOOGLE_CLIENT_ID!, callback: (r) => cb.current(r.credential), hd: 'knu.ac.kr', ux_mode: 'popup' })
        id.renderButton(box.current, {
          type: 'standard',
          theme: 'filled_black',
          size: 'large',
          shape: 'rectangular',
          text: 'signin_with',
          locale: 'ko',
          width: Math.min(354, box.current.clientWidth || 354),
        })
        setLoading(false)
      })
      .catch(() => alive && onError('Google 로그인을 불러오지 못했어요. 네트워크를 확인해 주세요'))
    return () => {
      alive = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // 버튼 상자는 Google 스크립트가 내용을 채우므로 React 자식을 두지 않음
  return (
    <div className="google-btn-wrap">
      <div className="google-btn" ref={box} />
      {loading && <p className="t-caption google-loading">Google 로그인 불러오는 중...</p>}
    </div>
  )
}
