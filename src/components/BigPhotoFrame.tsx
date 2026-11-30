import ApiImg from './ApiImg'

/**
 * AI 판별·도감 등록·개체 상세 화면의 큰 사진 카드 (시안 402 기준 357×484).
 * Point 프레임 + 위쪽 가운데 홈 + Sub1 테두리 사진. 사진이 없으면 회색 자리.
 * unknown(미발견 개체): Sub1 프레임 + Point 면 + 큰 ?
 */
export default function BigPhotoFrame({ src, alt = '', unknown }: { src?: string; alt?: string; unknown?: boolean }) {
  return (
    <div className={`big-frame${unknown ? ' unknown' : ''}`}>
      <svg viewBox="0 0 357 484" preserveAspectRatio="none" aria-hidden className="big-frame-bg">
        <path
          d="M30 0 H112 C140 0 146 32 178.5 32 C211 32 217 0 245 0 H327 A30 30 0 0 1 357 30 V454 A30 30 0 0 1 327 484 H30 A30 30 0 0 1 0 454 V30 A30 30 0 0 1 30 0 Z"
          fill={unknown ? 'var(--sub1)' : 'var(--point-80)'}
        />
      </svg>
      {unknown ? (
        <div className="big-frame-photo">
          <span aria-hidden>?</span>
        </div>
      ) : (
        <div className="big-frame-photo"><ApiImg src={src} alt={alt} /></div>
      )}
    </div>
  )
}
