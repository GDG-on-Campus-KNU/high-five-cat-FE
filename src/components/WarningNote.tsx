import { WarningIcon } from './icons'

export default function WarningNote({ children = '야생동물은 가까이 접근하지 마세요' }: { children?: string }) {
  return (
    <p className="warning-note t-subtitle" role="note">
      <WarningIcon />
      {children}
    </p>
  )
}
