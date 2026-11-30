/**
 * 시안에 쓰였지만 아직 SVG를 못 받은 아이콘 (임시: Phosphor, MIT).
 * currentColor라 CSS color로 색이 바뀜. 디자이너 아이콘 받으면 교체.
 */
const P = { viewBox: '0 0 256 256', fill: 'currentColor', 'aria-hidden': true } as const

export const WarningIcon = ({ size = 28 }: { size?: number }) => (
  <svg width={size} height={size} {...P}>
    <path d="M236.8,188.09,149.35,36.22h0a24.76,24.76,0,0,0-42.7,0L19.2,188.09a23.51,23.51,0,0,0,0,23.72A24.35,24.35,0,0,0,40.55,224h174.9a24.35,24.35,0,0,0,21.33-12.19A23.51,23.51,0,0,0,236.8,188.09ZM222.93,203.8a8.5,8.5,0,0,1-7.48,4.2H40.55a8.5,8.5,0,0,1-7.48-4.2,7.59,7.59,0,0,1,0-7.72L120.52,44.21a8.75,8.75,0,0,1,15,0l87.45,151.87A7.59,7.59,0,0,1,222.93,203.8ZM120,144V104a8,8,0,0,1,16,0v40a8,8,0,0,1-16,0Zm20,36a12,12,0,1,1-12-12A12,12,0,0,1,140,180Z" />
  </svg>
)

export const FlipCameraIcon = ({ size = 32 }: { size?: number }) => (
  <svg width={size} height={size} {...P}>
    <path d="M224,48V96a8,8,0,0,1-8,8H168a8,8,0,0,1,0-16h28.69L182.06,73.37a79.56,79.56,0,0,0-56.13-23.43h-.45A79.52,79.52,0,0,0,69.59,72.71,8,8,0,0,1,58.41,61.27a96,96,0,0,1,135,.79L208,76.69V48a8,8,0,0,1,16,0ZM186.41,183.29a80,80,0,0,1-112.47-.66L59.31,168H88a8,8,0,0,0,0-16H40a8,8,0,0,0-8,8v48a8,8,0,0,0,16,0V179.31l14.63,14.63A95.43,95.43,0,0,0,130,222.06h.53a95.36,95.36,0,0,0,67.07-27.33,8,8,0,0,0-11.18-11.44Z" />
  </svg>
)

export const ChevronRightIcon = ({ size = 24 }: { size?: number }) => (
  <svg width={size} height={size} {...P}>
    <path d="M181.66,133.66l-80,80a8,8,0,0,1-11.32-11.32L164.69,128,90.34,53.66a8,8,0,0,1,11.32-11.32l80,80A8,8,0,0,1,181.66,133.66Z" />
  </svg>
)

/** ① ② ③ (원 + 숫자) */
export const CircledNumber = ({ n, size = 28 }: { n: number; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 28 28" aria-hidden>
    <circle cx="14" cy="14" r="12.5" fill="none" stroke="currentColor" strokeWidth="2" />
    <text x="14" y="19" textAnchor="middle" fontSize="15" fontWeight="600" fill="currentColor">
      {n}
    </text>
  </svg>
)

export const ChevronDownIcon = ({ size = 28 }: { size?: number }) => (
  <svg width={size} height={size} {...P}>
    <path d="M213.66,101.66l-80,80a8,8,0,0,1-11.32,0l-80-80A8,8,0,0,1,53.66,90.34L128,164.69l74.34-74.35a8,8,0,0,1,11.32,11.32Z" />
  </svg>
)

/** 랭킹 1등 트로피 (숫자 포함) */
export const TrophyIcon = ({ n = 1, size = 56 }: { n?: number; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 56 56" aria-hidden>
    <path d="M14 6h28v14a14 14 0 0 1-28 0z" fill="currentColor" />
    <path d="M14 10H6v4a9 9 0 0 0 9 9M42 10h8v4a9 9 0 0 1-9 9" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" />
    <path d="M24 33h8v9h-8z" fill="currentColor" />
    <path d="M16 50a12 6 0 0 1 24 0z" fill="currentColor" />
    <text x="28" y="24" textAnchor="middle" fontSize="15" fontWeight="700" fill="var(--main)">
      {n}
    </text>
  </svg>
)

/** 랭킹 2·3등 메달 (리본 + 원 안 숫자) */
export const MedalIcon = ({ n, size = 44 }: { n: number; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 44 44" aria-hidden fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
    <path d="M14 3l6 13M30 3l-6 13M22 3v11" />
    <circle cx="22" cy="28" r="12" />
    <text x="22" y="33.5" textAnchor="middle" fontSize="15" fontWeight="700" fill="currentColor" stroke="none">
      {n}
    </text>
  </svg>
)

/** 2.7 GPS 안내: 발바닥이 그려진 위치 핀 */
export const PawPinIcon = ({ size = 56 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 56 56" aria-hidden>
    <path d="M28 54C28 54 8 36 8 22a20 20 0 0 1 40 0c0 14-20 32-20 32z" fill="var(--main)" />
    <g fill="var(--point)">
      <ellipse cx="28" cy="27" rx="7" ry="6" />
      <circle cx="19.5" cy="20" r="3" />
      <circle cx="25" cy="15" r="3" />
      <circle cx="31" cy="15" r="3" />
      <circle cx="36.5" cy="20" r="3" />
    </g>
  </svg>
)
