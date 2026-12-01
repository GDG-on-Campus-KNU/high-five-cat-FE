import { useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { fetchAnimal, type AnimalPhoto } from '../../api'
import AppShell from '../../components/AppShell'
import BigPhotoFrame from '../../components/BigPhotoFrame'
import NotchCard from '../../components/NotchCard'
import PageHeader from '../../components/PageHeader'
import PhotoViewer from '../../components/PhotoViewer'
import TimelineButton from '../../components/TimelineButton'
import { useLoad } from '../../hooks/useLoad'
import { getCaptured } from '../../photoStore'

const fmtDate = (iso: string) => {
  const d = new Date(iso)
  return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`
}

/** 2.3.1 발견 개체 상세 / 2.3.2 미발견 개체 */
export default function AnimalDetailPage() {
  const id = Number(useParams().animalId)
  const navigate = useNavigate()
  const { data: a, error } = useLoad(() => fetchAnimal(id), [id])
  const [viewing, setViewing] = useState<AnimalPhoto | null>(null)

  if (a && !a.discovered) {
    return (
      <AppShell withNav pattern="none">
        <PageHeader title="미발견 개체" onBack={() => navigate(-1)} />
        <div className="result">
          <BigPhotoFrame unknown />
          <div className="unknown-text">
            <h2 className="t-title">아직 발견되지 않은 친구</h2>
            <p className="t-caption">
              캠퍼스를 탐험하며 새로운 동물을
              <br />
              발견하고 도감을 채워 보세요
            </p>
          </div>
        </div>
      </AppShell>
    )
  }

  // 대표 사진: 이번 세션에 내가 찍은 사진 → 서버 대표 사진
  const photoUrl = (p: { id: number; url?: string }) => getCaptured(p.id)?.url ?? p.url
  const cover = a?.photos.filter((p) => p.byMe).map(photoUrl).find(Boolean) ?? a?.photoUrl

  return (
    <AppShell withNav pattern="none">
      <PageHeader title="개체 상세" onBack={() => navigate(-1)} />
      <div className="result">
        <BigPhotoFrame src={cover} alt={a?.name} />

        {error ? (
          <p className="empty-note t-body">개체 정보를 불러오지 못했어요</p>
        ) : (
          <>
            <div className="detail-head">
              <h2 className="t-title">{a?.name ?? '...'}</h2>
            </div>
            <p className="t-caption detail-sub">{a ? [a.firstFinder, a.trait].filter(Boolean).join(' • ') || `내가 찍은 사진 ${a.photos.length}장` : ' '}</p>

            <dl className="stat-card">
              <div>
                <dt className="t-body">최초 발견</dt>
                <dd>{a ? fmtDate(a.firstFoundAt) : '-'}</dd>
              </div>
              <div>
                <dt className="t-body">누적 목격</dt>
                <dd>{a ? `${a.sightingCount} 회` : '-'}</dd>
              </div>
              <div>
                <dt className="t-body">출몰 장소</dt>
                <dd>{a?.zoneName ?? '-'}</dd>
              </div>
            </dl>

            <h3 className="t-subtitle section-title">목격 사진 타임라인</h3>
            {a && a.photos.length === 0 ? (
              <p className="empty-note t-body">아직 목격 사진이 없어요</p>
            ) : (
              <ul className="photo-grid">
                {a?.photos.map((p) => (
                  <li key={p.id}>
                    {p.byMe ? (
                      <button className="photo-grid-btn" aria-label={`${a.name} #${p.no} 크게 보기`} onClick={() => setViewing(p)}>
                        <NotchCard variant="found" src={photoUrl(p)} alt={`${a.name} #${p.no}`} />
                      </button>
                    ) : (
                      <NotchCard variant="unknown" />
                    )}
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </div>
      <TimelineButton className="floating-timeline" />
      {viewing && a && (
        <PhotoViewer
          src={photoUrl(viewing)}
          title={`${a.name} #${viewing.no}`}
          seenAt={viewing.seenAt}
          zoneName={viewing.zoneName}
          onClose={() => setViewing(null)}
        />
      )}
    </AppShell>
  )
}
