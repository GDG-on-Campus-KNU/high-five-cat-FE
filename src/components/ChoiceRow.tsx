import type { ReactNode } from 'react'
import { ChevronRightIcon } from './icons'

interface Props {
  leading: ReactNode
  title: string
  description: string
  /** 시안의 채워진(Point) 상태. 누르는 동안에도 채워짐 */
  highlighted?: boolean
  onClick: () => void
}

/** 2.2.2 AI 판별 실행바: 번호/사진 + 제목·설명 + > */
export default function ChoiceRow({ leading, title, description, highlighted, onClick }: Props) {
  return (
    <button className={`choice-row${highlighted ? ' on' : ''}`} onClick={onClick}>
      <span className="choice-leading">{leading}</span>
      <span className="choice-text">
        <span className="t-subtitle">{title}</span>
        <span className="t-caption">{description}</span>
      </span>
      <ChevronRightIcon />
    </button>
  )
}
