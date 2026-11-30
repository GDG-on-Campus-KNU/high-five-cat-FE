import ApiImg from './ApiImg'

/** 동물 사진 카드 (Point 프레임 + 위쪽 가운데 홈). 사진이 없으면 회색 자리 */
export default function PhotoFrame({ src, alt = '' }: { src?: string; alt?: string }) {
  return (
    <div className="photo-frame">
      <svg viewBox="0 0 159 160" aria-hidden className="photo-frame-bg">
        <path
          d="M16 0 H48 C58 0 60 9 70 9 H89 C99 9 101 0 111 0 H143 A16 16 0 0 1 159 16 V144 A16 16 0 0 1 143 160 H16 A16 16 0 0 1 0 144 V16 A16 16 0 0 1 16 0 Z"
          fill="var(--point-80)"
        />
      </svg>
      <div className="photo-frame-inner"><ApiImg src={src} alt={alt} /></div>
    </div>
  )
}
