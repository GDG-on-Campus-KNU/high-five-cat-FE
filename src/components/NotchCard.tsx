import ApiImg from './ApiImg'

/**
 * 도감 카드 (위쪽 가운데 홈이 파인 카드).
 * - found: Point 프레임 + Sub1 테두리 사진 (사진이 없으면 회색 자리)
 * - unknown: Sub1 카드 + Point 색 ?
 */
export default function NotchCard({ variant, src, alt = '' }: { variant: 'found' | 'unknown'; src?: string; alt?: string }) {
  return (
    <div className={`notch-card ${variant}`}>
      <svg viewBox="0 0 158 170" preserveAspectRatio="none" aria-hidden className="notch-card-bg">
        <path d="M16 0 H48 C62 0 64 12 79 12 C94 12 96 0 110 0 H142 A16 16 0 0 1 158 16 V154 A16 16 0 0 1 142 170 H16 A16 16 0 0 1 0 154 V16 A16 16 0 0 1 16 0 Z" />
      </svg>
      {variant === 'found' ? (
        <div className="notch-card-photo"><ApiImg src={src} alt={alt} /></div>
      ) : (
        <span className="notch-card-q" aria-hidden>
          ?
        </span>
      )}
    </div>
  )
}
