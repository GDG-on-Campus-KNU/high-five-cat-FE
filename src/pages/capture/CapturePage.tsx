import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { uploadSighting } from '../../api'
import AppShell from '../../components/AppShell'
import { FlipCameraIcon } from '../../components/icons'
import PageHeader from '../../components/PageHeader'
import { MAX_ACCURACY_M } from '../../config/campus'
import { OUT_OF_CAMPUS_MSG, useMain } from '../../layouts/MainLayout'
import { getLastPhotoUrl, saveCaptured, setPendingUpload } from '../../photoStore'

/**
 * BE는 사진을 가운데 정사각형으로 잘라 AI(512px)와 도감(최대 2048px)에 쓴다.
 * → 화면에 보이는 영역의 가운데 정사각형을 미리 잘라 보내면 용량이 줄고, 화면의 가이드와 AI가 보는 영역이 같아진다.
 */
const UPLOAD_SIDE = 1280
const FLASH_MS = 120

/** 영상에서 뷰파인더에 보이는 영역(object-fit: cover)의 가운데 정사각형을 잘라 JPEG로 */
function captureSquare(v: HTMLVideoElement, viewAspect: number): Promise<Blob | null> {
  const w = v.videoWidth
  const h = v.videoHeight
  // 화면에 보이는 영역
  const visW = w / h > viewAspect ? h * viewAspect : w
  const visH = w / h > viewAspect ? h : w / viewAspect
  const side = Math.min(visW, visH)
  const sx = (w - side) / 2
  const sy = (h - side) / 2
  const out = Math.min(UPLOAD_SIDE, Math.round(side))
  const canvas = document.createElement('canvas')
  canvas.width = out
  canvas.height = out
  canvas.getContext('2d')!.drawImage(v, sx, sy, side, side, 0, 0, out, out)
  return new Promise((r) => canvas.toBlob(r, 'image/jpeg', 0.88))
}

/**
 * 2.2 사진 촬영.
 * 갤러리 업로드를 막기 위해 <input type="file"> 대신 getUserMedia로 카메라를 직접 띄우고 canvas로 캡처.
 * 셔터를 누르면 바로 결과 화면으로 넘어가고(찰칵), 업로드·AI 판별은 거기서 이어서 기다린다.
 */
export default function CapturePage() {
  const navigate = useNavigate()
  const { geo, onCampus, canCapture, showDeniedGuide, reloadZones } = useMain()
  const video = useRef<HTMLVideoElement>(null)
  const finder = useRef<HTMLDivElement>(null)
  const [facing, setFacing] = useState<'environment' | 'user'>('environment')
  const [camError, setCamError] = useState<string | null>(null)
  const [ready, setReady] = useState(false)
  const [shooting, setShooting] = useState(false)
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
    if (!v || !v.videoWidth || !fix || !canCapture || fix.accuracy > MAX_ACCURACY_M || shooting) return
    setShooting(true) // 플래시 + 중복 탭 방지
    const capturedAt = new Date()
    const rect = finder.current?.getBoundingClientRect()
    const blob = await captureSquare(v, rect ? rect.width / rect.height : 3 / 4)
    if (!blob) return setShooting(false)

    const url = URL.createObjectURL(blob)
    const tempId = -Date.now()
    saveCaptured(tempId, { url, zoneName: '', capturedAt })
    setPendingUpload(
      tempId,
      uploadSighting(blob, fix, capturedAt).then((res) => {
        saveCaptured(res.sighting_id, { url, zoneName: res.zone_name, capturedAt })
        reloadZones()
        return res
      }),
    )
    setTimeout(() => navigate(`/capture/${tempId}`), FLASH_MS)
  }

  return (
    <AppShell pattern="capture" fullscreen>
      <PageHeader title="사진 촬영" />

      <div className="capture">
        <div className="viewfinder" ref={finder}>
          <video
            ref={video}
            playsInline
            muted
            autoPlay
            onLoadedMetadata={() => setReady(true)}
            className={facing === 'user' ? 'mirrored' : ''}
          />
          {/* AI가 보는 영역 (가운데 정사각형) */}
          <div className="viewfinder-guide" aria-hidden />
          {shooting && <div className="viewfinder-flash" aria-hidden />}
          {(camError || blockReason) && <p className="viewfinder-msg glass t-body">{camError ?? blockReason}</p>}
        </div>

        <div className="capture-controls">
          <div className="capture-thumb">{lastPhoto && <img src={lastPhoto} alt="최근 촬영" />}</div>
          <button
            className="shutter-btn"
            onClick={shoot}
            disabled={!ready || !canCapture || shooting}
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
