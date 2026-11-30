import * as mock from './api.mock'
import type { Fix } from './hooks/useGeolocation'

/** 기본은 목데이터. 실제 BE를 붙일 땐 .env.local 에 VITE_USE_MOCK=false */
export const USE_MOCK = import.meta.env.VITE_USE_MOCK !== 'false'

export class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
  ) {
    super(message)
  }
}

const USER_KEY = 'mannanyang.tempUserId'

/** 로그인 전(1주차) 기기별 임시 사용자 ID. 2주차 인증으로 교체. */
function tempUserId(): string {
  try {
    let id = localStorage.getItem(USER_KEY)
    if (!id) {
      id = `temp-${crypto.randomUUID()}`
      localStorage.setItem(USER_KEY, id)
    }
    return id
  } catch {
    return 'temp-user'
  }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(path, {
    ...init,
    headers: { 'X-User-Id': tempUserId(), ...init.headers },
  })
  if (!res.ok) {
    const body = await res.json().catch(() => null)
    const d = body?.detail
    throw new ApiError(
      res.status,
      d?.code ?? 'HTTP_ERROR',
      d?.message ?? (typeof d === 'string' ? d : '요청에 실패했어요. 잠시 후 다시 시도해 주세요'),
    )
  }
  return res.json()
}

export interface UploadResult {
  sighting_id: number
  zone_id: string
  zone_name: string
  created_at: string
  ai_status: string
}

export function uploadSighting(image: Blob, fix: Fix, capturedAt: Date): Promise<UploadResult> {
  if (USE_MOCK) return mock.uploadSighting(image, fix, capturedAt)
  const form = new FormData()
  form.append('image', image, 'capture.jpg')
  form.append('lat', String(fix.lat))
  form.append('lng', String(fix.lng))
  form.append('accuracy', String(fix.accuracy))
  form.append('captured_at', capturedAt.toISOString())
  return request('/api/sightings', { method: 'POST', body: form })
}

/** AI(Re-ID) 판별 결과. TODO(BE): 현재 BE 스펙엔 없음 → 목록 API에 추가 요청 필요 */
export interface AnimalSummary {
  id?: number // 도감 개체 ID (상세 보기 이동용)
  name: string // 예: 치즈
  species: string // 예: 고양이
}

export interface MapSighting {
  id: number
  seen_at: string
  /** 판별 전이면 null */
  animal: AnimalSummary | null
}

export interface MapZone {
  zone_id: string
  zone_name: string
  count: number
  latest_seen_at: string
  sightings: MapSighting[] // 최신순
}

export interface MapResponse {
  generated_at: string
  ttl_seconds: number
  zones: MapZone[]
}

export const fetchMapSightings = (): Promise<MapResponse> =>
  USE_MOCK ? mock.fetchMapSightings() : request<MapResponse>('/api/map/sightings')

// ───────── AI 판별 · 도감 등록 ─────────
// TODO(BE): 아래 3개 API는 아직 BE 스펙에 없음 → 요청 필요 (경로는 제안)

export interface Animal {
  id: number
  name: string
  species: string
  photoUrl?: string // 대표 사진
}

export type Recognition =
  | { status: 'pending' } // 분석 중 → 잠시 후 다시 조회
  | { status: 'failed' } // 동물 인식 실패
  | { status: 'matched'; animal: Animal } // 기존 개체로 확신
  | { status: 'candidates'; candidates: (Animal & { score: number })[] } // 후보 제시 (+ 신규 등록 선택지)

/** 제안: GET /api/v1/sightings/{id}/recognition */
export const fetchRecognition = (sightingId: number): Promise<Recognition> =>
  USE_MOCK ? mock.fetchRecognition(sightingId) : request(`/api/v1/sightings/${sightingId}/recognition`)

/** 제안: POST /api/v1/sightings/{id}/identify { animalId } — 기존 개체 도감에 사진 추가 */
export const identifySighting = (sightingId: number, animalId: number): Promise<void> =>
  USE_MOCK
    ? mock.identifySighting(sightingId, animalId)
    : request(`/api/v1/sightings/${sightingId}/identify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ animalId }),
      })

export interface NewAnimalInput {
  name: string
  foundLocation: string
  status: string // 상태 메모 (예: 건강해 보여요)
}

/** 제안: POST /api/v1/animals { sightingId, name, foundLocation, status } — 신규 개체 등록 */
export const registerAnimal = (sightingId: number, input: NewAnimalInput): Promise<Animal> =>
  USE_MOCK
    ? mock.registerAnimal(sightingId, input)
    : request('/api/v1/animals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sightingId, ...input }),
      })

// ───────── 도감 · 타임라인 · 랭킹 · 마이 · 알림 ─────────
// TODO(BE): 아래 API는 아직 BE 스펙에 없음 → 요청 필요 (경로는 제안)

const json = (method: string, body: unknown): RequestInit => ({
  method,
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
})

export interface DexAnimal extends Animal {
  /** 내가 발견(촬영)한 개체인지. false면 도감에 ???로 표시 */
  discovered: boolean
  /** 내가 처음 등록해서 이름을 지은 개체인지 */
  namedByMe: boolean
  firstFinder: string
  trait: string
  firstFoundAt: string
  sightingCount: number
  /** 주로 출몰하는 장소 */
  zoneName: string
}

export interface AnimalPhoto {
  /** 목격(sighting) ID */
  id: number
  seenAt: string
  url?: string
  /** 내가 찍은 사진만 보이고, 나머지는 ?로 표시 */
  byMe: boolean
}

export interface AnimalDetail extends DexAnimal {
  photos: AnimalPhoto[] // 최신순
}

/** 제안: GET /api/v1/dex */
export const fetchDex = (): Promise<DexAnimal[]> => (USE_MOCK ? mock.fetchDex() : request('/api/v1/dex'))

/** 제안: GET /api/v1/animals/{id} */
export const fetchAnimal = (id: number): Promise<AnimalDetail> =>
  USE_MOCK ? mock.fetchAnimal(id) : request(`/api/v1/animals/${id}`)

export interface TimelineEntry {
  id: number
  seenAt: string
  animalId: number | null
  animalName: string
  zoneName: string
  photographer: string
  byMe: boolean
  photoUrl?: string
}

/** 제안: GET /api/v1/timeline?date=YYYY-MM-DD (그날의 목격, 시간순) */
export const fetchTimeline = (date: string): Promise<TimelineEntry[]> =>
  USE_MOCK ? mock.fetchTimeline(date) : request(`/api/v1/timeline?date=${date}`)

export type RankingKind = 'dex' | 'shots'

export interface RankingEntry {
  rank: number
  userId: string
  /** dex: 도감 수집 수, shots: 누적 촬영 횟수 */
  value: number
  isMe: boolean
}

/** 제안: GET /api/v1/ranking?kind=dex|shots */
export const fetchRanking = (kind: RankingKind): Promise<RankingEntry[]> =>
  USE_MOCK ? mock.fetchRanking(kind) : request(`/api/v1/ranking?kind=${kind}`)

export interface MyStats {
  shots: number
  found: number
  named: number
}

/** 제안: GET /api/v1/me/stats */
export const fetchMyStats = (): Promise<MyStats> => (USE_MOCK ? mock.fetchMyStats() : request('/api/v1/me/stats'))

export interface AppNotification {
  id: number
  kind: 'sighting' | 'photo' // 목격됨 / 새 사진 등록
  animalId: number
  animalName: string
  zoneName: string
  at: string
  read: boolean
  /** 관심 동물 알림인지 */
  interest: boolean
}

/** 제안: GET /api/v1/notifications */
export const fetchNotifications = (): Promise<AppNotification[]> =>
  USE_MOCK ? mock.fetchNotifications() : request('/api/v1/notifications')

/** 제안: POST /api/v1/notifications/{id}/read */
export const markNotificationRead = (id: number): Promise<void> =>
  USE_MOCK ? mock.markNotificationRead(id) : request(`/api/v1/notifications/${id}/read`, { method: 'POST' })

export interface InterestAnimal {
  animalId: number
  name: string
  zoneName: string
  photoUrl?: string
  on: boolean
}

/** 제안: GET /api/v1/me/interests (내가 발견한 개체 + 알림 여부) */
export const fetchInterests = (): Promise<InterestAnimal[]> =>
  USE_MOCK ? mock.fetchInterests() : request('/api/v1/me/interests')

/** 제안: PUT /api/v1/me/interests/{animalId} { on } */
export const setInterest = (animalId: number, on: boolean): Promise<void> =>
  USE_MOCK ? mock.setInterest(animalId, on) : request(`/api/v1/me/interests/${animalId}`, json('PUT', { on }))

export interface NotificationSettings {
  all: boolean
  interest: boolean // 관심 동물 목격
  news: boolean // 촬영 / 도감 소식
}

/** 제안: GET /api/v1/me/notification-settings */
export const fetchNotificationSettings = (): Promise<NotificationSettings> =>
  USE_MOCK ? mock.fetchNotificationSettings() : request('/api/v1/me/notification-settings')

/** 제안: PUT /api/v1/me/notification-settings */
export const saveNotificationSettings = (s: NotificationSettings): Promise<void> =>
  USE_MOCK ? mock.saveNotificationSettings(s) : request('/api/v1/me/notification-settings', json('PUT', s))
