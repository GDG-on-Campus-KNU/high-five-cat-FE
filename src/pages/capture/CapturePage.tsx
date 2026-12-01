import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { ApiError, uploadSighting } from '../../api'
import AppShell from '../../components/AppShell'
import { FlipCameraIcon } from '../../components/icons'
import PageHeader from '../../components/PageHeader'
import { MAX_ACCURACY_M } from '../../config/campus'
import { OUT_OF_CAMPUS_MSG, useMain } from '../../layouts/MainLayout'
import { getLastPhotoUrl, saveCaptured } from '../../photoStore'

const MAX_EDGE = 2048 // 업로드 용량 절약 (BE에서 다시 정규화)

/**
 * 2.2 사진 촬영.
 * 갤러리 업로드를 막기 위해 <input type="file"> 대신 getUserMedia로 카메라를 직접 띄우고 canvas로 캡처.
 * 셔터를 누른 순간의 위치를 같이 업로드 → AI 판별 결과 화면으로 이동.
 */
export default function CapturePage() {
  const navigate = useNavigate()
  const { geo, onCampus, canCapture, showDeniedGuide, showToast, reloadZones } = useMain()
  const video = useRef<HTMLVideoElement>(null)
  const [facing, setFacing] = useState<'environment' | 'user'>('environment')
  const [camError, setCamError] = useState<string | null>(null)
  const [ready, setReady] = useState(false)
  const [uploading, setUploading] = useState(false)
  const lastPhoto = getLastPhotoUrl()

  // 위치: 아직 요청 전이면 지금 요청 (촬영 탭을 누른 직후라 사용자 동작 맥락)
  useEffect(() => {
    if (geo.status === 'idle') geo.start()
    if (geo.status === 'denied') showDeniedGuide()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [geo.status])

  // 2.7 캠퍼스 밖이면 GPS 범위 안내 화면으로
  useEffect(() => {
    if (geo.status === 'ready' && onCampus === false) navigate('/gps', { replace: true })
  }, [geo.status, onCampus, navigate])

  // 카메라 (전/후면 전환 시 다시 염)
  useEffect(() => {
    let stream: MediaStream | null = null
    let cancelled = false
    setReady(false)
    setCamError(null)
    if (!navigator.mediaDevices?.getUserMedia) {
      setCamError('이 브라우저에서는 카메라를 사용할 수 없어요. Chrome 또는 Safari로 열어주세요.')
      return
    }
    navigator.mediaDevices
      .getUserMedia({ video: { facingMode: { ideal: facing }, width: { ideal: 1920 }, height: { ideal: 1080 } }, audio: false })
      .then((s) => {
        if (cancelled) return s.getTracks().forEach((t) => t.stop())
        stream = s
        const v = video.current!
        v.srcObject = s
        v.play().catch(() => {})
      })
      .catch((e: DOMException) =>
        setCamError(
          e.name === 'NotAllowedError'
            ? '카메라 권한이 거부됐어요. 브라우저 설정에서 카메라를 허용해 주세요.'
            : e.name === 'NotFoundError'
              ? '사용할 수 있는 카메라가 없어요.'
              : `카메라를 열 수 없어요 (${e.name})`,
        ),
      )
    return () => {
      cancelled = true
      stream?.getTracks().forEach((t) => t.stop())
    }
  }, [facing])

  const blockReason =
    geo.status === 'denied'
      ? '위치 권한이 필요해요'
      : geo.status !== 'ready'
        ? `위치 잡는 중...${geo.position ? ` (오차 ${Math.round(geo.position.accuracy)}m)` : ''}`
        : onCampus === false
          ? OUT_OF_CAMPUS_MSG
          : null

  const shoot = async () => {
    const v = video.current
    const fix = geo.getLatest()
    if (!v || !v.videoWidth || !fix || !canCapture || fix.accuracy > MAX_ACCURACY_M || uploading) return
    const capturedAt = new Date()
    const k = Math.min(1, MAX_EDGE / Math.max(v.videoWidth, v.videoHeight))
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(v.videoWidth * k)
    canvas.height = Math.round(v.videoHeight * k)
    canvas.getContext('2d')!.drawImage(v, 0, 0, canvas.width, canvas.height)
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/jpeg', 0.9))
    if (!blob) return

    setUploading(true)
    try {
      const res = await uploadSighting(blob, fix, capturedAt)
      reloadZones()
      saveCaptured(res.sighting_id, { url: URL.createObjectURL(blob), zoneName: res.zone_name, capturedAt })
      navigate(`/capture/${res.sighting_id}`)
    } catch (e) {
      if (e instanceof ApiError && e.code === 'RECOGNITION_FAILED') return navigate('/capture/failed')
      if (e instanceof ApiError && e.code === 'LOCATION_CHECK_FAILED') return navigate('/gps', { replace: true })
      showToast(e instanceof ApiError ? e.message : '업로드에 실패했어요. 네트워크를 확인해 주세요.')
      setUploading(false)
    }
  }

  return (
    <AppShell pattern="capture" fullscreen>
      <PageHeader title="사진 촬영" />

      <div className="capture">
        <div className="viewfinder">
          <video
            ref={video}
            playsInline
            muted
            autoPlay
            onLoadedMetadata={() => setReady(true)}
            className={facing === 'user' ? 'mirrored' : ''}
          />
          {(camError || blockReason || uploading) && (
            <p className="viewfinder-msg glass t-body">{uploading ? '사진을 올리고 있어요...' : (camError ?? blockReason)}</p>
          )}
        </div>

        <div className="capture-controls">
          <div className="capture-thumb">{lastPhoto && <img src={lastPhoto} alt="최근 촬영" />}</div>
          <button
            className="shutter-btn"
            onClick={shoot}
            disabled={!ready || !canCapture || uploading}
            aria-label="촬영"
          >
            <span />
          </button>
          <button
            className="flip-btn"
            onClick={() => setFacing((f) => (f === 'environment' ? 'user' : 'environment'))}
            aria-label="카메라 전환"
          >
            <FlipCameraIcon />
          </button>
        </div>
      </div>
    </AppShell>
  )
}
