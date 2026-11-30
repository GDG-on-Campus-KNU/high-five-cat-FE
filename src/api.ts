/**
 * API. 기본은 목데이터, 실제 BE를 붙일 땐 .env.local 에 VITE_USE_MOCK=false
 * BE 명세: POST /auth/google · /auth/signup, GET /auth/me, POST /image/upload, GET /image/list,
 *          GET /image/content/{id}, GET /area/list, GET /encyclopedia/list, GET /encyclopedia/{imageId}
 */
import * as mock from './api.mock'
import { campusZoneAt, type Area } from './config/areas'
import { ringCenter } from './geo/polygon'
import type { LatLng } from './geo/types'
import type { Fix } from './hooks/useGeolocation'
import { clearSession, getSession, getToken } from './session'

export const USE_MOCK = import.meta.env.VITE_USE_MOCK !== 'false'
/** BE 주소. 비우면 같은 오리진(/api → vite proxy) */
export const API_BASE: string = (import.meta.env.VITE_API_BASE ?? '').replace(/\/$/, '')

export class ApiError extends Error {
  constructor(
    public status: number,
    /** BE StatusCode 이름 (예: GPS_INACCURATE) */
    public code: string,
    message: string,
  ) {
    super(message)
  }
}

/** BE 오류 코드 → 이름 · 사용자 안내 문구 */
const ERRORS: Record<number, [string, string]> = {
  1: ['INVALID_UPLOAD', '사진을 올리지 못했어요. 다시 촬영해 주세요'],
  2: ['LOCATION_CHECK_FAILED', '현재 경북대학교 캠퍼스 안에서만 이용할 수 있어요'],
  3: ['RECOGNITION_FAILED', '동물을 인식하지 못했어요'],
  4: ['IMAGE_SAVE_FAILED', '사진을 저장하지 못했어요. 잠시 후 다시 시도해 주세요'],
  5: ['DATABASE_SAVE_FAILED', '저장에 실패했어요. 잠시 후 다시 시도해 주세요'],
  6: ['GPS_INACCURATE', '위치 정확도가 낮아요. 하늘이 보이는 곳에서 잠시 후 다시 시도해 주세요'],
  7: ['DATABASE_READ_FAILED', '정보를 불러오지 못했어요. 잠시 후 다시 시도해 주세요'],
  8: ['IMAGE_NOT_FOUND', '사진을 찾을 수 없어요'],
  9: ['INVALID_IMAGE_ID', '잘못된 사진이에요'],
  10: ['IMAGE_READ_FAILED', '사진을 읽지 못했어요'],
  11: ['NICKNAME_DUPLICATED', '이미 사용 중인 닉네임이에요'],
  12: ['INVALID_NICKNAME', '닉네임은 2~20자로 입력해 주세요'],
  13: ['INVALID_GOOGLE_TOKEN', 'Google 로그인이 만료됐어요. 다시 시도해 주세요'],
  14: ['GOOGLE_AUTH_FAILED', 'Google 인증에 실패했어요. 잠시 후 다시 시도해 주세요'],
  15: ['EMAIL_NOT_ALLOWED', '경북대학교(knu.ac.kr) 계정으로만 로그인할 수 있어요'],
  16: ['INVALID_SIGNUP_TOKEN', '가입 시간이 지났어요. 처음부터 다시 로그인해 주세요'],
  17: ['UNAUTHORIZED', '로그인이 만료됐어요. 다시 로그인해 주세요'],
}

export async function toApiError(res: Response): Promise<ApiError> {
  const body = await res.json().catch(() => null)
  const known = typeof body?.code === 'number' ? ERRORS[body.code] : undefined
  if (known) return new ApiError(res.status, known[0], known[1])
  if (res.status === 422) return new ApiError(422, 'VALIDATION_ERROR', '입력값을 확인해 주세요')
  return new ApiError(res.status, 'HTTP_ERROR', '요청에 실패했어요. 잠시 후 다시 시도해 주세요')
}

/** 서비스 토큰이 만료되면 세션을 지우고 로그인 화면으로 */
function onUnauthorized(e: ApiError) {
  if (e.code !== 'UNAUTHORIZED' || !getSession()) return
  clearSession()
  window.location.assign('/login')
}

export async function authedFetch(path: string, init: RequestInit = {}): Promise<Response> {
  const token = getToken()
  const res = await fetch(API_BASE + path, {
    ...init,
    headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}), ...init.headers },
  })
  if (!res.ok) {
    const e = await toApiError(res)
    onUnauthorized(e)
    throw e
  }
  return res
}

export async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  return (await authedFetch(path, init)).json()
}

const unix = (sec: number) => new Date(sec * 1000).toISOString()

// ───────── 구역 ─────────
/** GET /api/v1/area/list (한 번만 받아서 재사용) */
let areasPromise: Promise<Area[]> | null = null
export function fetchAreas(): Promise<Area[]> {
  if (USE_MOCK) return mock.fetchAreas()
  areasPromise ??= request<{ features: { properties: { locationId: number; name: string }; geometry: { coordinates: [number, number][][] } }[] }>(
    '/api/v1/area/list',
  )
    .then((fc) =>
      fc.features.map((f) => ({ id: f.properties.locationId, name: f.properties.name, polygon: f.geometry.coordinates })),
    )
    .catch((e) => {
      areasPromise = null // 실패하면 다음에 다시 시도
      throw e
    })
  return areasPromise
}

const areaName = (areas: Area[], id: number) => areas.find((a) => a.id === id)?.name ?? '캠퍼스'

// ───────── 업로드 · AI 판별 ─────────
export interface UploadResult {
  sighting_id: number // = BE imageId
  zone_id: string
  zone_name: string
  created_at: string
  ai_status: string
}

/** 업로드 응답의 판별 결과 (imageId → animalId). BE는 업로드 응답에서 바로 판별 결과를 준다 */
const uploadedAnimal = new Map<number, number>()

export async function uploadSighting(image: Blob, fix: Fix, capturedAt: Date): Promise<UploadResult> {
  if (USE_MOCK) return mock.uploadSighting(image, fix, capturedAt)
  const form = new FormData()
  form.append('metadata', new Blob([JSON.stringify({ latitude: fix.lat, longitude: fix.lng, accuracy: fix.accuracy })], { type: 'application/json' }))
  form.append('image', image, 'capture.jpg')
  const [res, areas] = await Promise.all([
    request<{ imageId: number; animalId: number }>('/api/v1/image/upload', { method: 'POST', body: form }),
    fetchAreas().catch(() => [] as Area[]),
  ])
  uploadedAnimal.set(res.imageId, res.animalId)
  const zone = campusZoneAt(areas, fix)
  return {
    sighting_id: res.imageId,
    zone_id: zone ? String(zone.id) : '',
    zone_name: zone?.name ?? '캠퍼스',
    created_at: capturedAt.toISOString(),
    ai_status: 'done',
  }
}

// ───────── 지도 (최근 1시간 공개 사진) ─────────
export interface AnimalSummary {
  id?: number // 도감 개체 ID (상세 보기 이동용)
  name: string // 예: 치즈
  species: string // 예: 고양이
}

export interface MapSighting {
  id: number
  seen_at: string
  /** TODO(BE): /image/list에 개체 정보가 없음 → 실제 BE에선 항상 null */
  animal: AnimalSummary | null
  photoUrl?: string
}

export interface MapZone {
  zone_id: string
  zone_name: string
  /** 핀 위치 (구역 중심). 없으면 zonePins 테이블 사용 */
  center?: LatLng
  count: number
  latest_seen_at: string
  sightings: MapSighting[] // 최신순
}

export interface MapResponse {
  generated_at: string
  ttl_seconds: number
  zones: MapZone[]
}

export async function fetchMapSightings(): Promise<MapResponse> {
  if (USE_MOCK) return mock.fetchMapSightings()
  const [areas, images] = await Promise.all([
    fetchAreas(),
    request<{ imageId: number; uploadedAt: number; locationId: number }[]>('/api/v1/image/list'),
  ])
  const grouped = new Map<number, typeof images>()
  for (const img of images) grouped.set(img.locationId, [...(grouped.get(img.locationId) ?? []), img]) // 이미 최신순
  const zones: MapZone[] = [...grouped].map(([id, items]) => {
    const area = areas.find((a) => a.id === id)
    return {
      zone_id: String(id),
      zone_name: area?.name ?? '캠퍼스',
      center: area ? ringCenter(area.polygon) : undefined,
      count: items.length,
      latest_seen_at: unix(items[0].uploadedAt),
      sightings: items.map((i) => ({
        id: i.imageId,
        seen_at: unix(i.uploadedAt),
        animal: null,
        photoUrl: `${API_BASE}/api/v1/image/content/${i.imageId}`,
      })),
    }
  })
  return { generated_at: new Date().toISOString(), ttl_seconds: 3600, zones }
}

// ───────── AI 판별 · 도감 등록 ─────────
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
  | { status: 'candidates'; candidates: (Animal & { score: number })[] } // 후보 제시 (+ 신규 등록 선택지). 목 전용

/** 실제 BE: 업로드 응답의 animalId로 도감에서 개체를 찾음 (후보 제시·신규 등록은 BE에 없음) */
export async function fetchRecognition(sightingId: number): Promise<Recognition> {
  if (USE_MOCK) return mock.fetchRecognition(sightingId)
  const list = await fetchEncyclopedia()
  const animalId = uploadedAnimal.get(sightingId) ?? list.find((a) => a.photos.some((p) => p.imageId === sightingId))?.animalId
  const a = list.find((x) => x.animalId === animalId)
  if (!a) return { status: 'failed' }
  return { status: 'matched', animal: { id: a.animalId, name: a.name, species: a.species, photoUrl: encyclopediaImage(a.photos[0]?.imageId) } }
}

/** 기존 개체 도감에 사진 추가. 실제 BE는 업로드할 때 이미 연결하므로 할 일 없음 */
export const identifySighting = (sightingId: number, animalId: number): Promise<void> =>
  USE_MOCK ? mock.identifySighting(sightingId, animalId) : Promise.resolve()

export interface NewAnimalInput {
  name: string
  foundLocation: string
  status: string // 상태 메모 (예: 건강해 보여요)
}

/** 신규 개체 등록. TODO(BE): API 없음 */
export const registerAnimal = (sightingId: number, input: NewAnimalInput): Promise<Animal> =>
  USE_MOCK
    ? mock.registerAnimal(sightingId, input)
    : Promise.reject(new ApiError(501, 'NOT_SUPPORTED', '신규 개체 등록은 아직 준비 중이에요'))

// ───────── 도감 (실제 BE) ─────────
interface EncyclopediaItem {
  animalId: number
  name: string
  species: string
  photos: { imageId: number; uploadedAt: number; locationId: number }[] // 최신순
}

/** GET /api/v1/encyclopedia/list — 내가 발견한 개체와 내 사진 */
const fetchEncyclopedia = () => request<EncyclopediaItem[]>('/api/v1/encyclopedia/list')

/** 도감 사진 주소 (인증 필요 → AuthImage/useImageSrc가 토큰을 붙여 받음) */
export const encyclopediaImage = (imageId?: number) => (imageId === undefined ? undefined : `${API_BASE}/api/v1/encyclopedia/${imageId}`)

/** 가장 많이 찍힌 구역 */
function mainArea(areas: Area[], photos: EncyclopediaItem['photos']) {
  const count = new Map<number, number>()
  for (const p of photos) count.set(p.locationId, (count.get(p.locationId) ?? 0) + 1)
  const top = [...count].sort((a, b) => b[1] - a[1])[0]
  return top ? areaName(areas, top[0]) : '-'
}

function toDexAnimal(a: EncyclopediaItem, areas: Area[]): DexAnimal {
  const oldest = a.photos[a.photos.length - 1]
  return {
    id: a.animalId,
    name: a.name,
    species: a.species,
    photoUrl: encyclopediaImage(a.photos[0]?.imageId),
    discovered: true,
    namedByMe: false,
    firstFinder: '', // TODO(BE): 최초 발견자·특징은 API에 없음
    trait: '',
    firstFoundAt: oldest ? unix(oldest.uploadedAt) : new Date().toISOString(),
    sightingCount: a.photos.length,
    zoneName: mainArea(areas, a.photos),
  }
}

// ───────── 도감 · 타임라인 · 랭킹 · 마이 · 알림 ─────────
// TODO(BE): 랭킹·알림·관심 개체·알림 설정·미발견 개체 목록은 BE에 없음 → 실제 모드에서도 목데이터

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

/** 도감. 실제 BE는 내가 발견한 개체만 줌 (TODO(BE): 미발견 개체를 ???로 보여주려면 전체 개체 수/목록 필요) */
export async function fetchDex(): Promise<DexAnimal[]> {
  if (USE_MOCK) return mock.fetchDex()
  const [list, areas] = await Promise.all([fetchEncyclopedia(), fetchAreas().catch(() => [] as Area[])])
  return list.map((a) => toDexAnimal(a, areas))
}

export async function fetchAnimal(id: number): Promise<AnimalDetail> {
  if (USE_MOCK) return mock.fetchAnimal(id)
  const [list, areas] = await Promise.all([fetchEncyclopedia(), fetchAreas().catch(() => [] as Area[])])
  const a = list.find((x) => x.animalId === id)
  if (!a) {
    // 내 도감에 없음 = 미발견
    return { id, name: '', species: '', discovered: false, namedByMe: false, firstFinder: '', trait: '', firstFoundAt: '', sightingCount: 0, zoneName: '', photos: [] }
  }
  return {
    ...toDexAnimal(a, areas),
    photos: a.photos.map((p) => ({ id: p.imageId, seenAt: unix(p.uploadedAt), url: encyclopediaImage(p.imageId), byMe: true })),
  }
}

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

/** 그날의 목격 (시간순). 실제 BE: 도감의 내 사진으로 구성 (TODO(BE): 다른 사람 기록은 API 없음) */
export async function fetchTimeline(date: string): Promise<TimelineEntry[]> {
  if (USE_MOCK) return mock.fetchTimeline(date)
  const [list, areas] = await Promise.all([fetchEncyclopedia(), fetchAreas().catch(() => [] as Area[])])
  const me = getSession()?.name ?? '나'
  const [y, m, d] = date.split('-').map(Number)
  const start = new Date(y, m - 1, d).getTime() / 1000
  return list
    .flatMap((a) =>
      a.photos
        .filter((p) => p.uploadedAt >= start && p.uploadedAt < start + 86400)
        .map((p) => ({
          id: p.imageId,
          seenAt: unix(p.uploadedAt),
          animalId: a.animalId,
          animalName: a.name,
          zoneName: areaName(areas, p.locationId),
          photographer: me,
          byMe: true,
          photoUrl: encyclopediaImage(p.imageId),
        })),
    )
    .sort((x, y2) => x.seenAt.localeCompare(y2.seenAt))
}

export type RankingKind = 'dex' | 'shots'

export interface RankingEntry {
  rank: number
  userId: string
  /** dex: 도감 수집 수, shots: 누적 촬영 횟수 */
  value: number
  isMe: boolean
}

/** TODO(BE): 랭킹 API 없음 (제안: GET /api/v1/ranking?kind=dex|shots) */
export const fetchRanking = (kind: RankingKind): Promise<RankingEntry[]> => mock.fetchRanking(kind)

export interface MyStats {
  shots: number
  found: number
  named: number
}

/** 실제 BE: 도감 목록에서 계산 (네이밍은 API 없음 → 0) */
export async function fetchMyStats(): Promise<MyStats> {
  if (USE_MOCK) return mock.fetchMyStats()
  const list = await fetchEncyclopedia()
  return { shots: list.reduce((n, a) => n + a.photos.length, 0), found: list.length, named: 0 }
}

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

/** TODO(BE): 알림 API 없음 (제안: GET /api/v1/notifications) */
export const fetchNotifications = (): Promise<AppNotification[]> => mock.fetchNotifications()

/** TODO(BE): 제안 POST /api/v1/notifications/{id}/read */
export const markNotificationRead = (id: number): Promise<void> => mock.markNotificationRead(id)

export interface InterestAnimal {
  animalId: number
  name: string
  zoneName: string
  photoUrl?: string
  on: boolean
}

/** TODO(BE): 제안 GET /api/v1/me/interests (내가 발견한 개체 + 알림 여부) */
export const fetchInterests = (): Promise<InterestAnimal[]> => mock.fetchInterests()

/** TODO(BE): 제안 PUT /api/v1/me/interests/{animalId} { on } */
export const setInterest = (animalId: number, on: boolean): Promise<void> => mock.setInterest(animalId, on)

export interface NotificationSettings {
  all: boolean
  interest: boolean // 관심 동물 목격
  news: boolean // 촬영 / 도감 소식
}

/** TODO(BE): 제안 GET /api/v1/me/notification-settings */
export const fetchNotificationSettings = (): Promise<NotificationSettings> => mock.fetchNotificationSettings()

/** TODO(BE): 제안 PUT /api/v1/me/notification-settings */
export const saveNotificationSettings = (s: NotificationSettings): Promise<void> => mock.saveNotificationSettings(s)
