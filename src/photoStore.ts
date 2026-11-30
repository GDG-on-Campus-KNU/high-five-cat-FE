/**
 * 방금 찍은 사진(blob URL)과 업로드 결과를 결과 화면들에 넘기기 위한 메모리 저장소.
 * 새로고침하면 사라짐 → 그땐 사진 자리를 회색으로 두고, 서버 사진(/images/content/{id})을 쓰면 됨.
 */
export interface CapturedPhoto {
  url: string
  zoneName: string
  capturedAt: Date
}

const store = new Map<number, CapturedPhoto>()
let lastUrl: string | null = null

export function saveCaptured(sightingId: number, p: CapturedPhoto) {
  store.set(sightingId, p)
  lastUrl = p.url
}
export const getCaptured = (sightingId: number) => store.get(sightingId)
/** 촬영 화면 왼쪽 썸네일용 */
export const getLastPhotoUrl = () => lastUrl
