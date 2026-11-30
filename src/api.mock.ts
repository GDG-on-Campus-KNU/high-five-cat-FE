/**
 * 목 API — BE 없이 FE 개발용. 실제 BE와 같은 응답 형태·에러 코드를 흉내낸다.
 * - 업로드한 목격은 localStorage에 저장 (새로고침해도 유지, 1시간 지나면 자연히 사라짐)
 * - 진입 시 시간대가 다른 시드 데이터가 있어 핀이 흐려지는 모습을 바로 볼 수 있음
 * - 초기화: 콘솔에서 localStorage.removeItem('mannanyang.mock.sightings')
 */
import { ApiError, type Animal, type AnimalSummary, type MapResponse, type MapZone, type NewAnimalInput, type Recognition, type UploadResult } from './api'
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
const CHEESE = { name: '치즈', species: '고양이' }
const GOMDORI = { name: '곰돌이', species: '고양이' }
const KKAMI = { name: '까미', species: '고양이' }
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
  if (fix.accuracy > MAX_ACCURACY_M) throw new ApiError(422, 'LOW_ACCURACY', '위치 정확도가 낮아요. 잠시 후 다시 시도해 주세요')
  if (!isOnCampus(fix)) throw new ApiError(403, 'OUT_OF_CAMPUS', '현재 대구캠퍼스(산격동)에서만 이용할 수 있어요')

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

// ───────── AI 판별 · 도감 (목) ─────────
const ANIMALS: Animal[] = [
  { id: 1, name: '치즈', species: '고양이' },
  { id: 2, name: '나비', species: '고양이' },
  { id: 3, name: '곰돌이', species: '고양이' },
]
const ANALYZE_MS = 1500 // "분석 중" 연출 시간

export async function fetchRecognition(sightingId: number): Promise<Recognition> {
  await delay()
  const s = uploads.find((u) => u.id === sightingId)
  if (s && Date.now() - s.created_at < ANALYZE_MS) return { status: 'pending' }

  const modes = ['matched', 'candidates', 'failed'] as const
  const mode = getAiMode() === 'auto' ? modes[Math.abs(sightingId) % 3] : getAiMode()
  if (mode === 'failed') return { status: 'failed' }
  if (mode === 'matched') return { status: 'matched', animal: ANIMALS[0] }
  return {
    status: 'candidates',
    candidates: [
      { ...ANIMALS[0], score: 0.82 },
      { ...ANIMALS[1], score: 0.41 },
    ],
  }
}

function setAnimal(sightingId: number, a: Animal) {
  uploads = uploads.map((u) => (u.id === sightingId ? { ...u, animal: { name: a.name, species: a.species } } : u))
  saveUploads(uploads)
}

export async function identifySighting(sightingId: number, animalId: number): Promise<void> {
  await delay(500)
  const a = ANIMALS.find((x) => x.id === animalId)
  if (!a) throw new ApiError(404, 'ANIMAL_NOT_FOUND', '선택한 친구를 찾을 수 없어요')
  setAnimal(sightingId, a)
}

export async function registerAnimal(sightingId: number, input: NewAnimalInput): Promise<Animal> {
  await delay(500)
  const a: Animal = { id: Date.now(), name: input.name, species: '고양이' } // TODO: 종은 AI 결과로
  ANIMALS.push(a)
  setAnimal(sightingId, a)
  return a
}
