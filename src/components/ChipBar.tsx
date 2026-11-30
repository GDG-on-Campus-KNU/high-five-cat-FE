interface Props<T extends string> {
  items: { id: T; label: string }[]
  value: T
  onChange: (id: T) => void
  /** 도감처럼 헤더 아래에 고정 + 가로 스크롤 (디자인 가이드 3번) */
  sticky?: boolean
  label: string
}

/** 필터 칩 (선택되면 Point로 채워짐) */
export default function ChipBar<T extends string>({ items, value, onChange, sticky, label }: Props<T>) {
  return (
    <div className={`chip-bar${sticky ? ' sticky' : ''}`} role="tablist" aria-label={label}>
      {items.map((it) => (
        <button
          key={it.id}
          role="tab"
          aria-selected={it.id === value}
          className={`chip t-body${it.id === value ? ' on' : ''}`}
          onClick={(e) => {
            onChange(it.id)
            e.currentTarget.scrollIntoView({ inline: 'nearest', block: 'nearest', behavior: 'smooth' })
          }}
        >
          {it.label}
        </button>
      ))}
    </div>
  )
}
