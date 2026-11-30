import type { ReactNode } from 'react'
import { ChevronRightIcon } from './icons'

interface Props {
  leading?: ReactNode
  title: string
  description: string
  /** 시안의 채워진(Point) 상태. 누르는 동안에도 채워짐 */
  highlighted?: boolean
  /** 로그아웃처럼 빨간 테두리 */
  danger?: boolean
  onClick: () => void
}

/** 실행바: 번호/사진/점 + 제목·설명 + > (AI 판별, 마이페이지 메뉴, 알림) */
export default function ChoiceRow({ leading, title, description, highlighted, danger, onClick }: Props) {
  return (
    <button className={`choice-row${highlighted ? ' on' : ''}${danger ? ' danger' : ''}`} onClick={onClick}>
      {leading && <span className="choice-leading">{leading}</span>}
      <span className="choice-text">
        <span className="t-subtitle">{title}</span>
        <span className="t-caption">{description}</span>
      </span>
      <ChevronRightIcon />
    </button>
  )
}
