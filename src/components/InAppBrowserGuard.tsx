import { useState, type ReactNode } from 'react'

const IN_APP_PATTERNS: [RegExp, string][] = [
  [/KAKAOTALK/i, '카카오톡'],
  [/NAVER\(inapp/i, '네이버'],
  [/Instagram/i, '인스타그램'],
  [/FBAN|FBAV|FB_IAB/i, '페이스북'],
  [/\bLine\//i, '라인'],
  [/everytimeApp/i, '에브리타임'],
  [/DaumApps/i, '다음'],
  [/; wv\)/i, '앱'], // Android WebView 일반
]

export function detectInAppBrowser(ua = navigator.userAgent): string | null {
  return IN_APP_PATTERNS.find(([re]) => re.test(ua))?.[1] ?? null
}

/** 인앱 브라우저는 카메라/위치 권한이 불안정해서 외부 브라우저로 유도한다 */
export default function InAppBrowserGuard({ children }: { children: ReactNode }) {
  const [app] = useState(detectInAppBrowser)
  const [dismissed, setDismissed] = useState(false)
  const [copied, setCopied] = useState(false)
  if (!app || dismissed) return <>{children}</>

  const ua = navigator.userAgent
  const url = location.href
  const isAndroid = /Android/i.test(ua)
  const isKakao = /KAKAOTALK/i.test(ua)

  const openExternal = () => {
    if (isKakao) {
      location.href = `kakaotalk://web/openExternal?url=${encodeURIComponent(url)}`
    } else if (isAndroid) {
      location.href = `intent://${url.replace(/^https?:\/\//, '')}#Intent;scheme=https;package=com.android.chrome;end`
    }
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
    } catch {
      prompt('아래 주소를 복사해 주세요', url)
    }
  }

  return (
    <div className="inapp">
      <div className="inapp-card">
        <div className="inapp-emoji">🐈</div>
        <h2 className="t-title">Chrome 또는 Safari로 열어주세요</h2>
        <p className="t-body">
          {app} 안의 브라우저에서는 카메라와 위치가 제대로 동작하지 않을 수 있어요.
          {!isKakao && !isAndroid && (
            <>
              <br />
              오른쪽 아래(또는 위) <b>⋯</b> 메뉴 → <b>Safari로 열기</b>를 눌러주세요.
            </>
          )}
        </p>
        {(isKakao || isAndroid) && (
          <button className="btn primary t-subtitle" onClick={openExternal}>
            {isAndroid ? 'Chrome으로 열기' : '기본 브라우저로 열기'}
          </button>
        )}
        <button className="btn secondary t-subtitle" onClick={copy}>
          {copied ? '주소 복사됨 ✓' : '주소 복사하기'}
        </button>
        <button className="link t-caption" onClick={() => setDismissed(true)}>
          그냥 여기서 볼게요
        </button>
      </div>
    </div>
  )
}
