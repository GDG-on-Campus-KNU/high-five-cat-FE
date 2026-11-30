/**
 * 목 API — BE 없이 FE 개발용. 실제 BE와 같은 응답 형태·에러 코드를 흉내낸다.
 * - 업로드한 목격은 localStorage에 저장 (새로고침해도 유지, 1시간 지나면 자연히 사라짐)
 * - 진입 시 시간대가 다른 시드 데이터가 있어 핀이 흐려지는 모습을 바로 볼 수 있음
 * - 초기화: 콘솔에서 localStorage.removeItem('mannanyang.mock.sightings')
 */
import {
  ApiError,
  type Animal,
  type AnimalDetail,
  type AnimalPhoto,
  type AnimalSummary,
  type AppNotification,
  type DexAnimal,
  type InterestAnimal,
  type MapResponse,
  type MapZone,
  type MyStats,
  type NewAnimalInput,
  type NotificationSettings,
  type RankingEntry,
  type RankingKind,
  type Recognition,
  type TimelineEntry,
  type UploadResult,
} from './api'
import type { Area } from './config/areas'
import { getSession } from './session'
import { getAiMode } from './dev/aiOverride'
import { isOnCampus, MAX_ACCURACY_M, SIGHTING_TTL_MS, zoneFeatures } from './config/campus'
import { distanceToPolygonEdgeM, pointInPolygon } from './geo/polygon'
import type { Fix } from './hooks/useGeolocation'

interface MockSighting {
  id: number
  zone_id: string
  created_at: number // epoch ms
  animal: AnimalSummary | null
}

const STORE_KEY = 'mannanyang.mock.sightings'
const MIN = 60_000
const delay = (ms = 300) => new Promise((r) => setTimeout(r, ms))

// 시드: 페이지 로드 시점 기준 상대 시간 (5분 전 = 진함, 55분 전 = 거의 투명)
const loadedAt = Date.now()
const CHEESE = { id: 1, name: '치즈', species: '고양이' }
const GOMDORI = { id: 3, name: '곰돌이', species: '고양이' }
const KKAMI = { id: 4, name: '까미', species: '고양이' }
const SEED: MockSighting[] = [
  { id: -1, zone_id: 'center', created_at: loadedAt - 3 * MIN, animal: CHEESE },
  { id: -2, zone_id: 'center', created_at: loadedAt - 8 * MIN, animal: CHEESE },
  { id: -3, zone_id: 'center', created_at: loadedAt - 20 * MIN, animal: GOMDORI },
  { id: -4, zone_id: 'north-gate', created_at: loadedAt - 15 * MIN, animal: KKAMI },
  { id: -5, zone_id: 'main-gate', created_at: loadedAt - 35 * MIN, animal: GOMDORI },
  { id: -6, zone_id: 'west', created_at: loadedAt - 50 * MIN, animal: null },
  { id: -7, zone_id: 'north-east', created_at: loadedAt - 57 * MIN, animal: KKAMI },
]

function loadUploads(): MockSighting[] {
  try {
    return JSON.parse(localStorage.getItem(STORE_KEY) ?? '[]')
  } catch {
    return []
  }
}

function saveUploads(list: MockSighting[]) {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(list))
  } catch {
    /* private mode 등 — 메모리에서만 유지 */
  }
}

// localStorage가 막혀 있어도(private mode 등) 세션 동안은 메모리로 유지
let uploads: MockSighting[] = loadUploads()

/** BE geo.find_zone과 같은 규칙: 포함 구역, 없으면 가장 가까운 구역 */
function findZone(fix: Fix) {
  const p = { lat: fix.lat, lng: fix.lng }
  const hit = zoneFeatures.find((f) => pointInPolygon(p, f.geometry.coordinates))
  if (hit) return hit
  return zoneFeatures.reduce((best, f) =>
    distanceToPolygonEdgeM(p, f.geometry.coordinates) < distanceToPolygonEdgeM(p, best.geometry.coordinates) ? f : best,
  )
}

export async function uploadSighting(_image: Blob, fix: Fix, _capturedAt: Date): Promise<UploadResult> {
  await delay(600)
  if (fix.accuracy > MAX_ACCURACY_M) throw new ApiError(422, 'GPS_INACCURATE', '위치 정확도가 낮아요. 하늘이 보이는 곳에서 잠시 후 다시 시도해 주세요')
  if (!isOnCampus(fix)) throw new ApiError(403, 'LOCATION_CHECK_FAILED', '현재 대구캠퍼스(산격동)에서만 이용할 수 있어요')

  const zone = findZone(fix)
  const s: MockSighting = { id: Date.now(), zone_id: zone.properties.zone_id, created_at: Date.now(), animal: null } // AI 판별 전
  uploads = [...uploads, s].filter((x) => Date.now() - x.created_at < SIGHTING_TTL_MS)
  saveUploads(uploads)
  return {
    sighting_id: s.id,
    zone_id: s.zone_id,
    zone_name: zone.properties.name,
    created_at: new Date(s.created_at).toISOString(),
    ai_status: 'pending',
  }
}

export async function fetchMapSightings(): Promise<MapResponse> {
  await delay()
  const now = Date.now()
  const all = [...SEED, ...uploads]
    .filter((s) => now - s.created_at < SIGHTING_TTL_MS)
    .sort((a, b) => b.created_at - a.created_at)
    .map((s) => ({ ...s, animal: s.animal ?? null }))

  const names = Object.fromEntries(zoneFeatures.map((f) => [f.properties.zone_id, f.properties.name]))
  const grouped = new Map<string, MockSighting[]>()
  for (const s of all) grouped.set(s.zone_id, [...(grouped.get(s.zone_id) ?? []), s])

  const zones: MapZone[] = [...grouped].map(([zone_id, items]) => ({
    zone_id,
    zone_name: names[zone_id] ?? zone_id,
    count: items.length,
    latest_seen_at: new Date(items[0].created_at).toISOString(),
    sightings: items.map((i) => ({ id: i.id, seen_at: new Date(i.created_at).toISOString(), animal: i.animal })),
  }))
  return { generated_at: new Date(now).toISOString(), ttl_seconds: SIGHTING_TTL_MS / 1000, zones }
}

export async function fetchAreas(): Promise<Area[]> {
  return zoneFeatures.map((f, i) => ({ id: i + 1, name: f.properties.name, polygon: f.geometry.coordinates }))
}

// ───────── 도감 개체 (목) ─────────
const DAY = 24 * 60 * MIN

interface MockAnimal extends Animal {
  firstFinder: string
  trait: string
  firstFoundAt: number
  zoneName: string
  sightingCount: number
}

const BASE_ANIMALS: MockAnimal[] = [
  { id: 1, name: '치즈', species: '고양이', firstFinder: 'knu_meow', trait: '노란 털, 사람을 잘 따라요', firstFoundAt: Date.parse('2026-10-30T10:20:00+09:00'), zoneName: '중앙 구역', sightingCount: 24 },
  { id: 2, name: '나비', species: '고양이', firstFinder: 'me', trait: '하얀 양말을 신었어요', firstFoundAt: Date.parse('2026-11-02T14:05:00+09:00'), zoneName: '북문 일대', sightingCount: 17 },
  { id: 3, name: '곰돌이', species: '고양이', firstFinder: 'paw_paw', trait: '덩치가 크고 느긋해요', firstFoundAt: Date.parse('2026-11-05T09:40:00+09:00'), zoneName: '정문 일대', sightingCount: 9 },
  { id: 4, name: '까미', species: '고양이', firstFinder: 'knu_meow', trait: '검은 털, 경계심이 많아요', firstFoundAt: Date.parse('2026-11-08T17:30:00+09:00'), zoneName: '북동 구역', sightingCount: 12 },
  { id: 5, name: '참새', species: '새', firstFinder: 'birdwatch', trait: '무리 지어 다녀요', firstFoundAt: Date.parse('2026-11-11T08:10:00+09:00'), zoneName: '서편 구역', sightingCount: 6 },
  { id: 6, name: '점박이', species: '고양이', firstFinder: 'campus_cat', trait: '얼굴에 점이 있어요', firstFoundAt: Date.parse('2026-11-14T12:50:00+09:00'), zoneName: '남동 구역', sightingCount: 4 },
  { id: 7, name: '호두', species: '다람쥐', firstFinder: 'paw_paw', trait: '도토리를 좋아해요', firstFoundAt: Date.parse('2026-11-20T15:15:00+09:00'), zoneName: '중앙 구역', sightingCount: 3 },
  { id: 8, name: '뭉치', species: '고양이', firstFinder: 'birdwatch', trait: '털이 북슬북슬해요', firstFoundAt: Date.parse('2026-11-25T11:00:00+09:00'), zoneName: '정문 일대', sightingCount: 2 },
]

/** 내 기록 (발견·이름 지은 개체, 촬영 수) + 내가 새로 등록한 개체. 새로고침해도 유지 */
interface MeState {
  found: number[]
  named: number[]
  shots: number
  interests: number[]
  readNoti: number[]
  settings: NotificationSettings
  extraAnimals: MockAnimal[]
}
const ME_KEY = 'mannanyang.mock.me'
const ME_DEFAULT: MeState = {
  found: [1, 2, 3, 4],
  named: [2],
  shots: 12,
  interests: [1, 2],
  readNoti: [],
  settings: { all: true, interest: true, news: true },
  extraAnimals: [],
}
let me: MeState = (() => {
  try {
    return { ...ME_DEFAULT, ...JSON.parse(localStorage.getItem(ME_KEY) ?? '{}') }
  } catch {
    return ME_DEFAULT
  }
})()
function saveMe(patch: Partial<MeState>) {
  me = { ...me, ...patch }
  try {
    localStorage.setItem(ME_KEY, JSON.stringify(me))
  } catch {
    /* 메모리에서만 유지 */
  }
}

const myName = () => getSession()?.name ?? '나'
const allAnimals = () => [...BASE_ANIMALS, ...me.extraAnimals]
const findAnimal = (id: number) => allAnimals().find((a) => a.id === id)
const pick = ({ id, name, species, photoUrl }: Animal): Animal => ({ id, name, species, photoUrl })
const addUnique = (list: number[], id: number) => (list.includes(id) ? list : [...list, id])

function toDex(a: MockAnimal): DexAnimal {
  const myUploads = uploads.filter((u) => u.animal?.id === a.id).length
  return {
    ...pick(a),
    discovered: me.found.includes(a.id),
    namedByMe: me.named.includes(a.id),
    firstFinder: a.firstFinder === 'me' ? myName() : a.firstFinder,
    trait: a.trait,
    firstFoundAt: new Date(a.firstFoundAt).toISOString(),
    sightingCount: a.sightingCount + myUploads,
    zoneName: a.zoneName,
  }
}

// ───────── AI 판별 · 도감 등록 (목) ─────────
const ANALYZE_MS = 1500 // "분석 중" 연출 시간

export async function fetchRecognition(sightingId: number): Promise<Recognition> {
  await delay()
  const s = uploads.find((u) => u.id === sightingId)
  if (s && Date.now() - s.created_at < ANALYZE_MS) return { status: 'pending' }

  const modes = ['matched', 'candidates', 'failed'] as const
  const mode = getAiMode() === 'auto' ? modes[Math.abs(sightingId) % 3] : getAiMode()
  if (mode === 'failed') return { status: 'failed' }
  if (mode === 'matched') return { status: 'matched', animal: pick(BASE_ANIMALS[0]) }
  return {
    status: 'candidates',
    candidates: [
      { ...pick(BASE_ANIMALS[0]), score: 0.82 },
      { ...pick(BASE_ANIMALS[1]), score: 0.41 },
    ],
  }
}

function setAnimal(sightingId: number, a: Animal) {
  uploads = uploads.map((u) => (u.id === sightingId ? { ...u, animal: { id: a.id, name: a.name, species: a.species } } : u))
  saveUploads(uploads)
}

export async function identifySighting(sightingId: number, animalId: number): Promise<void> {
  await delay(500)
  const a = findAnimal(animalId)
  if (!a) throw new ApiError(404, 'ANIMAL_NOT_FOUND', '선택한 친구를 찾을 수 없어요')
  setAnimal(sightingId, a)
  saveMe({ found: addUnique(me.found, a.id), shots: me.shots + 1 })
}

export async function registerAnimal(sightingId: number, input: NewAnimalInput): Promise<Animal> {
  await delay(500)
  const zoneId = uploads.find((u) => u.id === sightingId)?.zone_id
  const zoneName = zoneFeatures.find((f) => f.properties.zone_id === zoneId)?.properties.name
  const a: MockAnimal = {
    id: Date.now(),
    name: input.name,
    species: '고양이', // TODO: 종은 AI 결과로
    firstFinder: 'me',
    trait: input.status || '아직 알려진 특징이 없어요',
    firstFoundAt: Date.now(),
    zoneName: input.foundLocation || zoneName || '캠퍼스',
    sightingCount: 0,
  }
  saveMe({
    extraAnimals: [...me.extraAnimals, a],
    found: addUnique(me.found, a.id),
    named: addUnique(me.named, a.id),
    shots: me.shots + 1,
  })
  setAnimal(sightingId, a)
  return pick(a)
}

// ───────── 도감 · 개체 상세 (목) ─────────
export async function fetchDex(): Promise<DexAnimal[]> {
  await delay()
  return allAnimals().map(toDex)
}

export async function fetchAnimal(id: number): Promise<AnimalDetail> {
  await delay()
  const a = findAnimal(id)
  if (!a) throw new ApiError(404, 'ANIMAL_NOT_FOUND', '도감에 없는 친구예요')
  const dex = toDex(a)

  // 이번 세션에 내가 올린 사진 + 시드 사진 (첫 2장은 내 사진으로 침)
  const mine: AnimalPhoto[] = uploads
    .filter((u) => u.animal?.id === id)
    .map((u) => ({ id: u.id, seenAt: new Date(u.created_at).toISOString(), byMe: true }))
  const seedCount = Math.min(a.sightingCount, 8)
  const seeds: AnimalPhoto[] = Array.from({ length: seedCount }, (_, i) => ({
    id: -(id * 100 + i),
    seenAt: new Date(loadedAt - (i + 1) * 0.7 * DAY).toISOString(),
    byMe: dex.discovered && i < 2,
  }))
  return { ...dex, photos: [...mine, ...seeds] }
}

// ───────── 사진 타임라인 (목) ─────────
/** 날짜별로 항상 같은 결과가 나오는 난수 */
function seeded(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const OTHER_USERS = ['knu_meow', 'paw_paw', 'birdwatch', 'campus_cat', 'nyang_lover']

export async function fetchTimeline(date: string): Promise<TimelineEntry[]> {
  await delay()
  const [y, m, d] = date.split('-').map(Number)
  const dayStart = new Date(y, m - 1, d).getTime()
  const rand = seeded(y * 10000 + m * 100 + d)
  const animals = allAnimals()
  const zones = zoneFeatures.map((f) => f.properties.name)

  const count = rand() < 0.25 ? 0 : 2 + Math.floor(rand() * 6) // 4일 중 하루는 기록 없음
  const seeds: TimelineEntry[] = Array.from({ length: count }, (_, i) => {
    const a = animals[Math.floor(rand() * Math.min(animals.length, BASE_ANIMALS.length))]
    const byMe = rand() < 0.3 && me.found.includes(a.id)
    const minutes = 8 * 60 + Math.floor(rand() * 10 * 12) * 5 // 08:00 ~ 18:00, 5분 단위
    return {
      id: -(dayStart / 1000 + i),
      seenAt: new Date(dayStart + minutes * MIN).toISOString(),
      animalId: a.id,
      animalName: a.name,
      zoneName: zones[Math.floor(rand() * zones.length)],
      photographer: byMe ? myName() : OTHER_USERS[Math.floor(rand() * OTHER_USERS.length)],
      byMe,
    }
  })

  const names = Object.fromEntries(zoneFeatures.map((f) => [f.properties.zone_id, f.properties.name]))
  const mine: TimelineEntry[] = uploads
    .filter((u) => u.animal && u.created_at >= dayStart && u.created_at < dayStart + DAY)
    .map((u) => ({
      id: u.id,
      seenAt: new Date(u.created_at).toISOString(),
      animalId: u.animal!.id ?? null,
      animalName: u.animal!.name,
      zoneName: names[u.zone_id] ?? u.zone_id,
      photographer: myName(),
      byMe: true,
    }))

  const now = Date.now()
  return [...seeds, ...mine].filter((e) => Date.parse(e.seenAt) <= now).sort((a, b) => a.seenAt.localeCompare(b.seenAt))
}

// ───────── 랭킹 · 마이 (목) ─────────
const RIVALS = [
  { userId: 'knu_meow', dex: 22, shots: 64 },
  { userId: 'paw_paw', dex: 13, shots: 41 },
  { userId: 'birdwatch', dex: 9, shots: 52 },
  { userId: 'campus_cat', dex: 7, shots: 19 },
  { userId: 'nyang_lover', dex: 5, shots: 23 },
  { userId: 'cheese_fan', dex: 3, shots: 8 },
]

export async function fetchMyStats(): Promise<MyStats> {
  await delay()
  return { shots: me.shots, found: me.found.length, named: me.named.length }
}

export async function fetchRanking(kind: RankingKind): Promise<RankingEntry[]> {
  await delay()
  const rows = [
    ...RIVALS.map((r) => ({ userId: r.userId, value: r[kind], isMe: false })),
    { userId: myName(), value: kind === 'dex' ? me.found.length : me.shots, isMe: true },
  ].sort((a, b) => b.value - a.value)
  return rows.map((r, i) => ({ ...r, rank: i + 1 }))
}

// ───────── 알림 · 관심 동물 (목) ─────────
const NOTI_SEED: Omit<AppNotification, 'read' | 'interest' | 'animalName'>[] = [
  { id: 1, kind: 'sighting', animalId: 1, zoneName: '중앙 구역', at: new Date(loadedAt - 10 * MIN).toISOString() },
  { id: 2, kind: 'photo', animalId: 2, zoneName: '북문 일대', at: new Date(loadedAt - 2 * 60 * MIN).toISOString() },
  { id: 3, kind: 'sighting', animalId: 4, zoneName: '북동 구역', at: new Date(loadedAt - 5 * 60 * MIN).toISOString() },
  { id: 4, kind: 'sighting', animalId: 2, zoneName: '북문 일대', at: new Date(loadedAt - DAY).toISOString() },
  { id: 5, kind: 'photo', animalId: 3, zoneName: '정문 일대', at: new Date(loadedAt - 2 * DAY).toISOString() },
  { id: 6, kind: 'photo', animalId: 1, zoneName: '중앙 구역', at: new Date(loadedAt - 3 * DAY).toISOString() },
]

export async function fetchNotifications(): Promise<AppNotification[]> {
  await delay()
  return NOTI_SEED.map((n) => ({
    ...n,
    animalName: findAnimal(n.animalId)?.name ?? '친구',
    read: me.readNoti.includes(n.id),
    interest: me.interests.includes(n.animalId),
  }))
}

export async function markNotificationRead(id: number): Promise<void> {
  await delay(100)
  saveMe({ readNoti: addUnique(me.readNoti, id) })
}

export async function fetchInterests(): Promise<InterestAnimal[]> {
  await delay()
  return allAnimals()
    .filter((a) => me.found.includes(a.id))
    .map((a) => ({ animalId: a.id, name: a.name, zoneName: a.zoneName, on: me.interests.includes(a.id) }))
}

export async function setInterest(animalId: number, on: boolean): Promise<void> {
  await delay(150)
  saveMe({ interests: on ? addUnique(me.interests, animalId) : me.interests.filter((x) => x !== animalId) })
}

export async function fetchNotificationSettings(): Promise<NotificationSettings> {
  await delay()
  return me.settings
}

export async function saveNotificationSettings(s: NotificationSettings): Promise<void> {
  await delay(150)
  saveMe({ settings: s })
}
