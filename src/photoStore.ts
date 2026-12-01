/**
 * 방금 찍은 사진(blob URL)과 진행 중인 업로드를 결과 화면들에 넘기기 위한 메모리 저장소.
 * 새로고침하면 사라짐 → 그땐 사진 자리를 회색으로 둠.
 */
import type { UploadResult } from './api'

export interface CapturedPhoto {
  url: string
  zoneName: string
  capturedAt: Date
}

const store = new Map<number, CapturedPhoto>()
const pending = new Map<number, Promise<UploadResult>>()
let lastUrl: string | null = null

export function saveCaptured(sightingId: number, p: CapturedPhoto) {
  store.set(sightingId, p)
  lastUrl = p.url
}
export const getCaptured = (sightingId: number) => store.get(sightingId)
/** 촬영 화면 왼쪽 썸네일용 */
export const getLastPhotoUrl = () => lastUrl

/** 셔터 직후 결과 화면으로 먼저 넘어가고, 업로드는 임시 ID로 이어서 기다림 */
export const setPendingUpload = (tempId: number, p: Promise<UploadResult>) => void pending.set(tempId, p)
export const getPendingUpload = (tempId: number) => pending.get(tempId)
