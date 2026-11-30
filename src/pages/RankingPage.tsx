import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import { fetchRanking, type RankingEntry, type RankingKind } from '../api'
import AppShell from '../components/AppShell'
import { ChevronDownIcon, CircledNumber, MedalIcon, TrophyIcon } from '../components/icons'
import PageHeader from '../components/PageHeader'
import { useLoad } from '../hooks/useLoad'

const TABS: { id: RankingKind; label: string }[] = [
  { id: 'dex', label: '도감 달성도' },
  { id: 'shots', label: '누적 촬영 횟수' },
]
const unit = (kind: RankingKind, v: number) => (kind === 'dex' ? `수집 ${v}마리` : `누적 촬영 ${v}회`)

/** 2.4 랭킹 (도감 달성도 / 누적 촬영 횟수) */
export default function RankingPage() {
  const navigate = useNavigate()
  const [kind, setKind] = useState<RankingKind>('dex')
  const [openRank, setOpenRank] = useState<number | null>(1)
  const { data, error } = useLoad(() => fetchRanking(kind), [kind])
  const top = (r: number) => data?.find((e) => e.rank === r)

  useEffect(() => setOpenRank(1), [kind])

  return (
    <AppShell withNav pattern="none">
      <PageHeader title="랭킹" onBack={() => navigate(-1)} />

      <div className="rank-tabs" role="tablist" aria-label="랭킹 기준">
        {TABS.map((t) => (
          <button key={t.id} role="tab" aria-selected={t.id === kind} className={`rank-tab t-subtitle${t.id === kind ? ' on' : ''}`} onClick={() => setKind(t.id)}>
            {t.label}
          </button>
        ))}
      </div>

      <div className="podium" aria-label="상위 3명">
        {[2, 1, 3].map((r) => {
          const e = top(r)
          return (
            <div key={r} className={`podium-col r${r}`}>
              {r === 1 ? <TrophyIcon /> : <MedalIcon n={r} />}
              <p className="t-caption podium-name">{e?.userId ?? '-'}</p>
              <div className="podium-bar">
                <span>{e?.value ?? ''}</span>
              </div>
            </div>
          )
        })}
      </div>

      <section className="rank-sheet glass">
        {error ? (
          <p className="empty-note t-body">랭킹을 불러오지 못했어요</p>
        ) : (
          <ol className="rank-list">
            {data?.map((e) => (
              <RankRow key={e.userId} e={e} kind={kind} open={openRank === e.rank} onToggle={() => setOpenRank(openRank === e.rank ? null : e.rank)} />
            ))}
          </ol>
        )}
      </section>
    </AppShell>
  )
}

function RankRow({ e, kind, open, onToggle }: { e: RankingEntry; kind: RankingKind; open: boolean; onToggle: () => void }) {
  return (
    <li>
      <button className={`rank-row${open ? ' on' : ''}${e.isMe ? ' me' : ''}`} aria-expanded={open} onClick={onToggle}>
        <CircledNumber n={e.rank} size={34} />
        <span className="choice-text">
          <span className="t-subtitle">
            {e.userId}
            {e.isMe && <span className="me-badge t-caption">나</span>}
          </span>
          <span className="t-caption">{unit(kind, e.value)}</span>
          {open && (
            <span className="t-caption rank-detail">
              {e.rank === 1 ? '현재 1위예요! 🏆' : `${e.rank}위 • ${kind === 'dex' ? '도감을 채워' : '사진을 찍어'} 순위를 올려 보세요`}
            </span>
          )}
        </span>
        <span className={`rank-chevron${open ? ' up' : ''}`}>
          <ChevronDownIcon />
        </span>
      </button>
    </li>
  )
}
