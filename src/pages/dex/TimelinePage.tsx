import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { fetchTimeline } from '../../api'
import ApiImg from '../../components/ApiImg'
import AppShell from '../../components/AppShell'
import PageHeader from '../../components/PageHeader'
import { useLoad } from '../../hooks/useLoad'
import { getCaptured } from '../../photoStore'

const DAYS_BACK = 41 // 오늘 포함 6주
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const WEEKDAYS = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT']

const ymd = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
/** "08 : 00 AM" */
const fmtTime = (iso: string) => {
  const d = new Date(iso)
  const h = d.getHours()
  return `${String(h % 12 || 12).padStart(2, '0')} : ${String(d.getMinutes()).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`
}

/** 2.3.3 사진 타임라인: 날짜를 고르면 그날의 목격을 시간순으로 */
export default function TimelinePage() {
  const navigate = useNavigate()
  const days = useMemo(() => {
    const today = new Date()
    return Array.from({ length: DAYS_BACK + 1 }, (_, i) => new Date(today.getFullYear(), today.getMonth(), today.getDate() - DAYS_BACK + i))
  }, [])
  const [selected, setSelected] = useState(days[days.length - 1])
  const [openId, setOpenId] = useState<number | null>(null)
  const { data, error } = useLoad(() => fetchTimeline(ymd(selected)), [ymd(selected)])
  const selectedRef = useRef<HTMLButtonElement>(null)

  // 선택한 날짜가 보이게 가로 스크롤
  useEffect(() => {
    selectedRef.current?.scrollIntoView({ inline: 'center', block: 'nearest' })
  }, [selected])

  // 날짜가 바뀌면 첫 기록을 펼쳐 둠 (시안)
  useEffect(() => {
    setOpenId(data?.[0]?.id ?? null)
  }, [data])

  return (
    <AppShell withNav pattern="none">
      <PageHeader title="사진 타임라인" onBack={() => navigate(-1)} />

      <div className="date-bar glass">
        <p className="t-subtitle date-month">{MONTHS[selected.getMonth()]}</p>
        <div className="date-strip" role="tablist" aria-label="날짜 선택">
          {days.map((d) => {
            const on = ymd(d) === ymd(selected)
            return (
              <button
                key={ymd(d)}
                ref={on ? selectedRef : undefined}
                role="tab"
                aria-selected={on}
                aria-label={`${d.getMonth() + 1}월 ${d.getDate()}일`}
                className={`date-cell${on ? ' on' : ''}`}
                onClick={() => setSelected(d)}
              >
                <span className="t-body">{d.getDate()}</span>
                <span className="t-caption">{WEEKDAYS[d.getDay()]}</span>
              </button>
            )
          })}
        </div>
      </div>

      {error ? (
        <p className="empty-note t-body">타임라인을 불러오지 못했어요. 잠시 후 다시 시도해 주세요</p>
      ) : data && data.length === 0 ? (
        <div className="timeline-empty">
          <h2 className="t-title">기록된 친구가 없어요</h2>
          <p className="t-caption">
            캠퍼스를 탐험하며 새로운 동물을
            <br />
            발견하고 도감을 채워 보세요
          </p>
        </div>
      ) : (
        <ol className="timeline">
          {data?.map((e) => {
            const open = e.id === openId
            const url = getCaptured(e.id)?.url ?? e.photoUrl
            return (
              <li key={e.id} className={`tl-item${open ? ' on' : ''}`}>
                <time className="tl-time t-caption" dateTime={e.seenAt}>
                  {fmtTime(e.seenAt)}
                </time>
                <button className="tl-card" aria-expanded={open} onClick={() => setOpenId(open ? null : e.id)}>
                  <span className="tl-tab" aria-hidden />
                  {open ? (
                    <span className="tl-body">
                      <span className="tl-text">
                        <span className="t-subtitle">{e.animalName}</span>
                        <span className="t-caption">{e.zoneName}</span>
                        <span className="t-caption">{e.byMe ? '내가 촬영한 기록' : `${e.photographer} 님의 촬영 기록`}</span>
                        {e.animalId !== null && (
                          <span
                            className="tl-link t-caption"
                            role="link"
                            tabIndex={0}
                            onClick={(ev) => {
                              ev.stopPropagation()
                              navigate(`/dex/${e.animalId}`)
                            }}
                            onKeyDown={(ev) => ev.key === 'Enter' && navigate(`/dex/${e.animalId}`)}
                          >
                            도감에서 보기 ›
                          </span>
                        )}
                      </span>
                      <span className="tl-photo">
                        <ApiImg src={url} />
                      </span>
                    </span>
                  ) : (
                    <span className="tl-body t-body">{e.animalName}</span>
                  )}
                </button>
              </li>
            )
          })}
        </ol>
      )}
    </AppShell>
  )
}
