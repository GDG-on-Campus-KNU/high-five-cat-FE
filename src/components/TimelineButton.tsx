import { useState } from 'react'
import { useNavigate } from 'react-router'
import timelineActive from '../assets/icons/timeline-active.svg'
import timeline from '../assets/icons/timeline.svg'
import ConfirmDialog from './ConfirmDialog'
import IconButton from './IconButton'

/** 사진 타임라인 버튼 → 확인창 → /timeline */
export default function TimelineButton({ className = '' }: { className?: string }) {
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()
  return (
    <>
      <IconButton icon={timeline} activeIcon={timelineActive} label="사진 타임라인" size={51} className={`timeline-btn ${className}`} onClick={() => setOpen(true)} />
      {open && (
        <ConfirmDialog
          icon={<img src={timelineActive} width={51} height={51} alt="" />}
          title="사진 타임라인으로 이동할까요?"
          description={
            <>
              지난 목격 기록과 사진을
              <br />
              시간순으로 확인할 수 있어요
            </>
          }
          confirmLabel="이동하기"
          onCancel={() => setOpen(false)}
          onConfirm={() => navigate('/timeline')}
        />
      )}
    </>
  )
}
