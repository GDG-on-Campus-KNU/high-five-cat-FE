/**
 * 온보딩 권한 요청 (카메라 · 위치 · 알림).
 * 거부돼도 앱은 계속 쓸 수 있고, 실제 기능을 쓸 때 다시 안내한다 (지도의 위치 권한 안내 등).
 */
export type PermissionResult = 'granted' | 'denied' | 'unsupported'

export interface PermissionResults {
  camera: PermissionResult
  location: PermissionResult
  notification: PermissionResult
}

const ASKED_KEY = 'mannanyang.permissionsAsked'

export async function requestCamera(): Promise<PermissionResult> {
  if (!navigator.mediaDevices?.getUserMedia) return 'unsupported'
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false })
    stream.getTracks().forEach((t) => t.stop()) // 권한만 받고 바로 끔
    return 'granted'
  } catch (e) {
    return (e as DOMException).name === 'NotAllowedError' ? 'denied' : 'unsupported'
  }
}

export function requestLocation(): Promise<PermissionResult> {
  if (!('geolocation' in navigator)) return Promise.resolve('unsupported')
  return new Promise((resolve) =>
    navigator.geolocation.getCurrentPosition(
      () => resolve('granted'),
      // 권한은 허용했지만 위치를 못 잡은 경우(실내 등)는 허용으로 본다
      (err) => resolve(err.code === err.PERMISSION_DENIED ? 'denied' : 'granted'),
      { enableHighAccuracy: true, timeout: 15_000, maximumAge: 60_000 },
    ),
  )
}

export function requestNotification(): Promise<PermissionResult> {
  // iOS Safari는 홈 화면에 추가한 웹앱에서만 알림 지원
  if (!('Notification' in window)) return Promise.resolve('unsupported')
  return Notification.requestPermission().then((p) => (p === 'granted' ? 'granted' : 'denied'))
}

/**
 * 반드시 버튼 클릭 핸들러에서 호출.
 * Safari는 알림 요청이 사용자 동작 직후여야 해서 알림을 가장 먼저 요청한다.
 */
export async function requestAllPermissions(): Promise<PermissionResults> {
  const notification = await requestNotification()
  const camera = await requestCamera()
  const location = await requestLocation()
  try {
    localStorage.setItem(ASKED_KEY, '1')
  } catch {
    /* noop */
  }
  return { camera, location, notification }
}

export function hasAskedPermissions(): boolean {
  try {
    return localStorage.getItem(ASKED_KEY) === '1'
  } catch {
    return false
  }
}

/** 현재 권한 상태 (프롬프트 없이 조회). 브라우저가 조회를 지원하지 않으면 'unsupported' */
export async function queryPermissions(): Promise<PermissionResults> {
  const q = async (name: string): Promise<PermissionResult> => {
    try {
      const s = await navigator.permissions.query({ name: name as PermissionName })
      return s.state === 'granted' ? 'granted' : 'denied' // prompt(아직 안 물어봄)도 꺼짐으로 표시
    } catch {
      return 'unsupported'
    }
  }
  const notification: PermissionResult = !('Notification' in window)
    ? 'unsupported'
    : Notification.permission === 'granted'
      ? 'granted'
      : 'denied'
  const [camera, location] = await Promise.all([q('camera'), q('geolocation')])
  return { camera, location, notification }
}
