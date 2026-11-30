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
const valueOf = (kind: RankingKind, e: RankingEntry) => (kind === 'dex' ? e.discovered : e.uploads)
const unit = (kind: RankingKind, e: RankingEntry) => (kind === 'dex' ? `발견 ${e.discovered}마리` : `누적 촬영 ${e.uploads}회`)

/** 시상대 배치: 가운데 1등, 왼쪽 2등, 오른쪽 3등 (목록 순서 기준. 공동 순위면 숫자는 같게 표시) */
const PODIUM = [
  { pos: 1, cls: 'r2' },
  { pos: 0, cls: 'r1' },
  { pos: 2, cls: 'r3' },
]

/** 2.4 랭킹 (도감 달성도 / 누적 촬영 횟수). 두 목록을 한 번에 받아 탭으로 전환 */
export default function RankingPage() {
  const navigate = useNavigate()
  const [kind, setKind] = useState<RankingKind>('dex')
  const { data, error } = useLoad(fetchRanking, [])
  const list = data?.[kind] ?? []
  const [openId, setOpenId] = useState<string | null>(null)

  // 탭을 바꾸거나 처음 불러오면 1등을 펼쳐 둠 (시안)
  useEffect(() => setOpenId(data?.[kind][0]?.userId ?? null), [data, kind])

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
        {PODIUM.map(({ pos, cls }) => {
          const e = list[pos]
          return (
            <div key={cls} className={`podium-col ${cls}`}>
              {pos === 0 ? <TrophyIcon n={e?.rank ?? 1} /> : <MedalIcon n={e?.rank ?? pos + 1} />}
              <p className="t-caption podium-name">{e?.nickname ?? '-'}</p>
              <div className="podium-bar">
                <span>{e ? valueOf(kind, e) : ''}</span>
              </div>
            </div>
          )
        })}
      </div>

      <section className="rank-sheet glass">
        {error ? (
          <p className="empty-note t-body">랭킹을 불러오지 못했어요</p>
        ) : data && list.length === 0 ? (
          <p className="empty-note t-body">아직 랭킹에 오른 친구가 없어요</p>
        ) : (
          <ol className="rank-list">
            {list.map((e) => (
              <RankRow key={e.userId} e={e} kind={kind} open={openId === e.userId} onToggle={() => setOpenId(openId === e.userId ? null : e.userId)} />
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
            {e.nickname}
            {e.isMe && <span className="me-badge t-caption">나</span>}
          </span>
          <span className="t-caption">{unit(kind, e)}</span>
          {open && (
            <span className="t-caption rank-detail">
              도감 {e.discovered}마리 • 촬영 {e.uploads}회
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
