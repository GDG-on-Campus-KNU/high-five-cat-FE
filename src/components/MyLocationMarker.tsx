import myLocationIcon from '../assets/icons/my-location.svg'
import type { Pixel } from '../geo/types'

interface Props {
  at: Pixel
  accuracyPx: number
  scale: number
  /** accuracy가 부족한 상태면 회색 */
  weak?: boolean
}

const SIZE = 14 // 디자이너 아이콘 원본 크기
const COLOR = '#CA7575' // my-location.svg 색

/** 내 위치: 디자이너 아이콘 + 펄스 + accuracy 반영 반투명 오차 원 */
export default function MyLocationMarker({ at, accuracyPx, scale, weak }: Props) {
  const color = weak ? 'var(--sub2)' : COLOR
  return (
    <g className="my-location" pointerEvents="none">
      <circle
        cx={at.x}
        cy={at.y}
        r={accuracyPx}
        fill={color}
        fillOpacity={0.18}
        stroke={color}
        strokeOpacity={0.6}
        strokeWidth={1.5 / scale}
      />
      <g transform={`translate(${at.x} ${at.y}) scale(${1 / scale})`}>
        <circle r={SIZE / 2} fill={color} className="pulse" />
        {weak ? (
          <circle r={SIZE / 2} fill={color} />
        ) : (
          <image href={myLocationIcon} x={-SIZE / 2} y={-SIZE / 2} width={SIZE} height={SIZE} />
        )}
      </g>
    </g>
  )
}
