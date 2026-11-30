import { useNavigate, useParams } from 'react-router'
import AppShell from '../components/AppShell'
import CampusMap from '../components/CampusMap'
import PageHeader from '../components/PageHeader'
import PhotoFrame from '../components/PhotoFrame'
import SightingPins from '../components/SightingPins'
import TimelineButton from '../components/TimelineButton'
import { useMain } from '../layouts/MainLayout'

/** 시안 기준: 지도는 헤더 바로 아래(원본 크기), 아래쪽은 정보 시트에 가려짐 */
const MAP_INSETS = { top: 129, left: 12, right: 12, bottom: 0 }

/** 2.1.2 구역별 동물 마커 → 동물 정보 */
export default function ZoneAnimalPage() {
  const { zoneId = '' } = useParams()
  const navigate = useNavigate()
  const { zones, now, openCamera, showToast } = useMain()
  const zone = zones.find((z) => z.zone_id === zoneId)
  const latest = zone?.sightings[0]
  const animal = latest?.animal ?? null

  return (
    <AppShell fullscreen pattern="none">
      <CampusMap insets={MAP_INSETS} align="top" maxInitialScale={1}>
        {(scale) => zone && <SightingPins zones={[zone]} now={now} scale={scale} />}
      </CampusMap>

      <PageHeader title="동물 정보" onBack={() => navigate(-1)} />

      <section className="animal-sheet glass">
        <TimelineButton className="sheet-timeline" />
        {zone && latest ? (
          <>
            <div className="animal-head">
              <PhotoFrame src={latest.photoUrl} alt="최근 목격 사진" />
              <div className="animal-meta">
                <h2 className="t-title">{animal?.name ?? '동물 친구'}</h2>
                <p className="t-subtitle animal-species">{animal?.species ?? `최근 1시간 ${zone.count}번 목격`}</p>
                <p className="t-caption">최근 목격 • {zone.zone_name}</p>
              </div>
            </div>
            <p className="t-body animal-hint">목격 사진과 발견 기록을 확인해요</p>
            <div className="animal-actions">
              <button
                className="btn-outline t-subtitle"
                onClick={() => (animal?.id ? navigate(`/dex/${animal.id}`) : showToast('도감에서 내가 만난 친구를 확인할 수 있어요'))}
              >
                상세 보기
              </button>
              <button className="btn-outline t-subtitle" onClick={openCamera}>
                사진 추가
              </button>
            </div>
          </>
        ) : (
          <p className="t-body animal-empty">이 구역의 최근 1시간 목격 기록이 없어요</p>
        )}
      </section>
    </AppShell>
  )
}
