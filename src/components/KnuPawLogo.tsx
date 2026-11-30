import logoUrl from '../assets/logo.svg'

/** KNU 발바닥 로고 (디자이너 SVG, 원본 72×57) */
export default function KnuPawLogo({ width = 170 }: { width?: number }) {
  return <img src={logoUrl} width={width} height={Math.round((width * 57) / 72)} alt="KNU" draggable={false} />
}
