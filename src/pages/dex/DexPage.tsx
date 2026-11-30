import { useNavigate, useSearchParams } from 'react-router'
import { fetchDex, type DexAnimal } from '../../api'
import AppShell from '../../components/AppShell'
import ChipBar from '../../components/ChipBar'
import NotchCard from '../../components/NotchCard'
import PageHeader from '../../components/PageHeader'
import TimelineButton from '../../components/TimelineButton'
import { useLoad } from '../../hooks/useLoad'

export type DexFilter = 'all' | 'named' | 'found' | 'unfound'

const FILTERS: { id: DexFilter; label: string; match: (a: DexAnimal) => boolean }[] = [
  { id: 'all', label: '캠퍼스 동물', match: () => true },
  { id: 'named', label: '네이밍 개체', match: (a) => a.namedByMe },
  { id: 'found', label: '발견 개체', match: (a) => a.discovered },
  { id: 'unfound', label: '미발견 개체', match: (a) => !a.discovered },
]

const EMPTY: Record<DexFilter, string> = {
  all: '아직 도감에 등록된 동물이 없어요',
  named: '내가 이름을 지어 준 친구가 아직 없어요',
  found: '아직 발견한 친구가 없어요',
  unfound: '캠퍼스의 친구를 모두 발견했어요!',
}

/** 2.3 동물 도감 (캠퍼스 동물 / 네이밍 / 발견 / 미발견). ?filter= 로 바로 열 수 있음 */
export default function DexPage() {
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const filter = (FILTERS.find((f) => f.id === params.get('filter'))?.id ?? 'all') as DexFilter
  const { data, error } = useLoad(fetchDex, [])
  const current = FILTERS.find((f) => f.id === filter)!
  const list = data?.filter(current.match) ?? []

  return (
    <AppShell withNav pattern="none">
      <PageHeader title="동물 도감" />
      <h2 className="t-title page-title">{filter === 'all' ? `캠퍼스 동물 ${data ? data.length : '-'}종` : current.label}</h2>

      <ChipBar
        sticky
        label="도감 필터"
        items={FILTERS}
        value={filter}
        onChange={(id) => setParams(id === 'all' ? {} : { filter: id }, { replace: true })}
      />

      {error ? (
        <p className="empty-note t-body">도감을 불러오지 못했어요. 잠시 후 다시 시도해 주세요</p>
      ) : data && list.length === 0 ? (
        <p className="empty-note t-body">{EMPTY[filter]}</p>
      ) : (
        <ul className="dex-grid">
          {list.map((a) => (
            <li key={a.id}>
              <button className="dex-card" onClick={() => navigate(`/dex/${a.id}`)}>
                <NotchCard variant={a.discovered ? 'found' : 'unknown'} src={a.photoUrl} alt={a.discovered ? a.name : ''} />
                <span className="t-subtitle">{a.discovered ? a.name : '???'}</span>
                <span className="t-caption">{a.discovered ? `${a.species} • 발견` : '미발견 개체'}</span>
              </button>
            </li>
          ))}
        </ul>
      )}

      <TimelineButton className="floating-timeline" />
    </AppShell>
  )
}
