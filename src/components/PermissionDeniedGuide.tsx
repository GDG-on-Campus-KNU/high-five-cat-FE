interface Props {
  onClose: () => void
}

function platform() {
  const ua = navigator.userAgent
  const ios = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  if (ios) return /CriOS/.test(ua) ? 'ios-chrome' : 'ios-safari'
  if (/Android/.test(ua)) return 'android'
  return 'other'
}

/** 위치 권한 거부(err.code === 1) 시 안내 */
export default function PermissionDeniedGuide({ onClose }: Props) {
  const p = platform()
  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <div className="sheet glass t-body" onClick={(e) => e.stopPropagation()}>
        <h2 className="t-title">위치 권한이 필요해요</h2>
        <p>만나냥은 고양이를 만난 곳에 흔적을 남기기 위해 위치를 사용해요. 정확한 위치는 다른 사람에게 공개되지 않아요.</p>

        {(p === 'ios-safari' || p === 'other') && (
          <>
            <h3 className="t-subtitle">iPhone · Safari</h3>
            <ol>
              <li>
                <b>설정</b> 앱 → <b>개인정보 보호 및 보안</b> → <b>위치 서비스</b>가 켜져 있는지 확인
              </li>
              <li>
                같은 화면 아래 <b>Safari 웹 사이트</b> → <b>앱을 사용하는 동안</b> 선택, <b>정확한 위치</b> 켜기
              </li>
              <li>
                Safari로 돌아와 주소창 왼쪽 <b>aA</b>(또는 ≡) → <b>웹 사이트 설정</b> → <b>위치</b> → <b>허용</b>
              </li>
              <li>페이지를 새로고침</li>
            </ol>
          </>
        )}
        {p === 'ios-chrome' && (
          <>
            <h3 className="t-subtitle">iPhone · Chrome</h3>
            <ol>
              <li>
                <b>설정</b> 앱 → <b>개인정보 보호 및 보안</b> → <b>위치 서비스</b> 켜기
              </li>
              <li>
                <b>설정</b> 앱 → <b>Chrome</b> → <b>위치</b> → <b>앱을 사용하는 동안</b>, <b>정확한 위치</b> 켜기
              </li>
              <li>Chrome으로 돌아와 페이지를 새로고침</li>
            </ol>
          </>
        )}
        {(p === 'android' || p === 'other') && (
          <>
            <h3 className="t-subtitle">Android · Chrome</h3>
            <ol>
              <li>
                주소창 왼쪽 아이콘 → <b>권한</b>(사이트 설정) → <b>위치</b> → <b>허용</b>
              </li>
              <li>휴대폰 위치(GPS)가 켜져 있는지 확인 후 새로고침</li>
            </ol>
          </>
        )}

        <div className="sheet-actions">
          <button className="btn secondary t-subtitle" onClick={onClose}>
            닫기
          </button>
          <button className="btn primary t-subtitle" onClick={() => location.reload()}>
            설정했어요, 새로고침
          </button>
        </div>
      </div>
    </div>
  )
}
