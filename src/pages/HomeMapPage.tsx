import { useEffect, useMemo, useRef } from 'react'
import { useNavigate } from 'react-router'
import bellActive from '../assets/icons/bell-active.svg'
import bell from '../assets/icons/bell.svg'
import locActive from '../assets/icons/map-pin-area-active.svg'
import loc from '../assets/icons/map-pin-area.svg'
import backIcon from '../assets/icons/back.svg'
import pinIcon from '../assets/icons/sighting-pin.svg'
import AppShell from '../components/AppShell'
import CampusMap, { type CampusMapHandle } from '../components/CampusMap'
import IconButton from '../components/IconButton'
import MyLocationMarker from '../components/MyLocationMarker'
import PageHeader from '../components/PageHeader'
import SightingPins from '../components/SightingPins'
import TimelineButton from '../components/TimelineButton'
import { OUT_OF_CAMPUS_MSG, useMain } from '../layouts/MainLayout'
import { projection } from '../map/projection'
import { timeAgo } from '../utils/time'

/** 시안(402×874) 기준: 헤더 114, 최근 목격 카드 위쪽 ~ 화면 아래 186 */
const MAP_INSETS = { top: 114, bottom: 186, left: 12, right: 12 }

/** 2 홈 지도 */
export default function HomeMapPage() {
  const { geo, onCampus, zones, now, showDeniedGuide } = useMain()
  const navigate = useNavigate()
  const map = useRef<CampusMapHandle>(null)
  const wantCenter = useRef(false)
  const pos = geo.position

  // "내 위치"를 누른 뒤 첫 위치가 오면 지도 이동
  useEffect(() => {
    if (wantCenter.current && pos) {
      wantCenter.current = false
      map.current?.centerOn(projection.toPixel(pos))
    }
  }, [pos])

  const onMyLocation = () => {
    if (geo.status === 'denied') return showDeniedGuide()
    if (pos) return map.current?.centerOn(projection.toPixel(pos))
    wantCenter.current = true
    geo.start() // 여기서 처음 권한 프롬프트
  }

  // 가장 최근 목격 1건
  const latest = useMemo(() => {
    let best: { zoneId: string; zoneName: string; seenAt: string; animal: string } | null = null
    for (const z of zones) {
      const s = z.sightings[0]
      if (s && (!best || s.seen_at > best.seenAt)) {
        best = { zoneId: z.zone_id, zoneName: z.zone_name, seenAt: s.seen_at, animal: s.animal?.name ?? '동물 친구' }
      }
    }
    return best
  }, [zones])

  const banner =
    geo.status === 'insecure'
      ? 'HTTPS 주소로 접속해야 위치와 카메라를 쓸 수 있어요'
      : geo.status === 'locating' && pos
        ? `위치 잡는 중... (오차 ${Math.round(pos.accuracy)}m)`
        : geo.status === 'ready' && onCampus === false
          ? OUT_OF_CAMPUS_MSG
          : null

  return (
    <AppShell fullscreen pattern="none">
      <CampusMap
        ref={map}
        insets={MAP_INSETS}
        maxInitialScale={1}
        onTap={(el) => {
          const zone = el?.closest('[data-zone]')?.getAttribute('data-zone')
          if (zone) navigate(`/zone/${zone}`)
        }}
      >
        {(scale) => (
          <>
            <SightingPins zones={zones} now={now} scale={scale} />
            {pos && (
              <MyLocationMarker
                at={projection.toPixel(pos)}
                accuracyPx={pos.accuracy * projection.pixelsPerMeter}
                scale={scale}
                weak={geo.status !== 'ready'}
              />
            )}
          </>
        )}
      </CampusMap>

      <PageHeader
        title="캠퍼스 지도"
        left={<IconButton icon={loc} activeIcon={locActive} label="내 위치" onClick={onMyLocation} />}
        right={<IconButton icon={bell} activeIcon={bellActive} label="알림" onClick={() => navigate('/notifications')} />}
      />

      {banner &&
        (banner === OUT_OF_CAMPUS_MSG ? (
          <button className="banner glass t-body" onClick={() => navigate('/gps')}>
            {banner} ›
          </button>
        ) : (
          <div className="banner glass t-body">{banner}</div>
        ))}

      <div className="home-bottom">
        <TimelineButton className="home-timeline" />
        <button
          className="recent-card glass"
          onClick={() => (latest ? navigate(`/zone/${latest.zoneId}`) : undefined)}
          disabled={!latest}
        >
          <img src={pinIcon} width={26} height={35} alt="" />
          <span className="t-subtitle recent-text">
            {latest ? `${latest.animal} • ${timeAgo(latest.seenAt, now)} • ${latest.zoneName}` : '최근 1시간 목격이 없어요'}
          </span>
          <img className="chevron" src={backIcon} width={10} height={18} alt="" />
        </button>
      </div>
    </AppShell>
  )
}
