import type { CSSProperties } from 'react'

/**
 * 단색 SVG 아이콘을 CSS 마스크로 그림 → 색은 부모의 color(currentColor)를 따름.
 * 누름 상태를 "이미지 교체(visibility 전환)"로 만들면 iOS 사파리가 탭을 호버로 처리해
 * 두 번 눌러야 이동하는 문제가 있어서, 색만 바꾸는 방식으로 그린다.
 */
export default function MaskIcon({ src, width, height }: { src: string; width?: number; height?: number }) {
  return <span className="mask-icon" aria-hidden style={{ '--icon': `url("${src}")`, width, height } as CSSProperties} />
}
