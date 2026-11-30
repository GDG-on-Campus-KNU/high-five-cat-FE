import type { MapZone } from '../api'
import pin1day from '../assets/icons/sighting-pin-1day.svg'
import pin1h from '../assets/icons/sighting-pin-1h.svg'
import pinHalfday from '../assets/icons/sighting-pin-halfday.svg'
import pinFresh from '../assets/icons/sighting-pin.svg'
import { SIGHTING_TTL_MS } from '../config/campus'
import { projection } from '../map/projection'
import { ZONE_PIN_PX } from '../map/zonePins'

interface Props {
  zones: MapZone[]
  now: number
  scale: number
}

/**
 * 핀 단계: 디자이너 아이콘 4단계를 TTL(1시간)에 균등 배분 → 15분마다 한 단계씩 옅어짐.
 * (파일명의 1시간/반나절/하루는 시안 이름일 뿐, 실제 기준은 SIGHTING_TTL_MS)
 */
const STAGES = [pinFresh, pin1h, pinHalfday, pin1day]
const PIN_W = 26
const PIN_H = 35

function pinFor(ageMs: number): string | null {
  if (ageMs < 0) return STAGES[0]
  if (ageMs >= SIGHTING_TTL_MS) return null // 1시간 지나면 사라짐
  return STAGES[Math.floor((ageMs / SIGHTING_TTL_MS) * STAGES.length)]
}

/** 구역별 목격 핀 (마지막 목격 기준). 핀 끝이 구역 좌표를 가리킴 */
export default function SightingPins({ zones, now, scale }: Props) {
  return (
    <g>
      {zones.map((z) => {
        // 목 구역은 zonePins 테이블(pin_px 보정 포함), BE 구역은 중심점 투영
        const at = ZONE_PIN_PX[z.zone_id] ?? (z.center && projection.toPixel(z.center))
        if (!at) return null
        const href = pinFor(now - Date.parse(z.latest_seen_at))
        if (!href) return null
        return (
          <g key={z.zone_id} data-zone={z.zone_id} className="pin-hit" transform={`translate(${at.x} ${at.y}) scale(${1 / scale})`}>
            <image href={href} x={-PIN_W / 2} y={-PIN_H} width={PIN_W} height={PIN_H} />
            {z.count > 1 && (
              <g transform={`translate(${PIN_W / 2 - 1} ${-PIN_H + 2})`}>
                <circle r={9} fill="var(--main)" stroke="var(--point)" strokeWidth={1.5} />
                <text y={3.5} textAnchor="middle" fontSize={10} fill="var(--sub3)" fontWeight={700}>
                  {z.count}
                </text>
              </g>
            )}
          </g>
        )
      })}
    </g>
  )
}
