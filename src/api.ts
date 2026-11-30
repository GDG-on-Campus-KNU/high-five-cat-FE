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
