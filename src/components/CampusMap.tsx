import { useCallback, useEffect, useImperativeHandle, useRef, useState, type ReactNode, type Ref } from 'react'
import { MAP_IMAGE_URL, MAP_SIZE } from '../config/mapCalibration'
import type { Pixel } from '../geo/types'

export interface CampusMapHandle {
  /** 지도 좌표 p를 보이는 영역(insets 제외) 가운데로 */
  centerOn(p: Pixel, minZoom?: number): void
}

interface View {
  s: number
  tx: number
  ty: number
}

export interface Insets {
  top: number
  right: number
  bottom: number
  left: number
}

interface Props {
  ref?: Ref<CampusMapHandle>
  /** 헤더·카드 등에 가려지는 영역. 처음 배치(fit)와 centerOn이 이 영역을 피한다 */
  insets?: Partial<Insets>
  /** 처음 배치: 보이는 영역 가운데 / 위쪽 정렬 */
  align?: 'center' | 'top'
  /** 처음 배율 상한 (1 = 원본 크기). 시안처럼 원본 크기로 보이게 할 때 */
  maxInitialScale?: number
  /** 드래그가 아닌 탭. el = 탭한 위치의 요소 (핀은 data-zone 속성으로 구분) */
  onTap?: (el: Element | null) => void
  /** 지도 좌표계(SVG 픽셀)로 그리는 오버레이. scale은 마커 크기 보정용 */
  children?: (scale: number) => ReactNode
}

const MAX_ZOOM = 6 // fit 배율 대비
const TAP_SLOP = 8 // px, 이보다 많이 움직이면 드래그

/** 캠퍼스 일러스트 + 오버레이. 드래그/핀치/휠 줌 + 탭 (의존성 없이 Pointer Events로 구현) */
export default function CampusMap({ ref, insets, align = 'center', maxInitialScale = Infinity, onTap, children }: Props) {
  const box = useRef<HTMLDivElement>(null)
  const size = useRef({ w: 0, h: 0 })
  const [view, setViewState] = useState<View | null>(null)
  const viewRef = useRef<View | null>(null)
  const pointers = useRef(new Map<number, Pixel>())
  const tap = useRef<{ x: number; y: number; moved: boolean } | null>(null)
  const ins: Insets = { top: 0, right: 0, bottom: 0, left: 0, ...insets }
  const insRef = useRef(ins)
  insRef.current = ins

  const visible = () => {
    const { w, h } = size.current
    const i = insRef.current
    return { x: i.left, y: i.top, w: Math.max(1, w - i.left - i.right), h: Math.max(1, h - i.top - i.bottom) }
  }
  const fitScale = () => {
    const a = visible()
    return Math.min(a.w / MAP_SIZE.width, a.h / MAP_SIZE.height)
  }

  const setView = useCallback((v: View) => {
    const { w, h } = size.current
    const fit = fitScale()
    const s = Math.min(Math.max(v.s, fit * 0.9), fit * MAX_ZOOM)
    // 지도가 화면 밖으로 완전히 나가지 않게: 지도 가장자리가 화면 중앙을 넘지 않도록
    const tx = Math.min(Math.max(v.tx, w / 2 - MAP_SIZE.width * s), w / 2)
    const ty = Math.min(Math.max(v.ty, h / 2 - MAP_SIZE.height * s), h / 2)
    viewRef.current = { s, tx, ty }
    setViewState(viewRef.current)
  }, [])

  const zoomAt = useCallback(
    (pt: Pixel, ratio: number, pan: Pixel = { x: 0, y: 0 }) => {
      const v = viewRef.current
      if (!v) return
      const fit = fitScale()
      const s = Math.min(Math.max(v.s * ratio, fit * 0.9), fit * MAX_ZOOM)
      const k = s / v.s
      setView({ s, tx: pt.x - (pt.x - v.tx) * k + pan.x, ty: pt.y - (pt.y - v.ty) * k + pan.y })
    },
    [setView],
  )

  // 컨테이너 크기 추적 + 최초 배치
  useEffect(() => {
    const el = box.current!
    const ro = new ResizeObserver(() => {
      size.current = { w: el.clientWidth, h: el.clientHeight }
      if (!viewRef.current) {
        const a = visible()
        const s = Math.min(fitScale(), maxInitialScale)
        setView({
          s,
          tx: a.x + (a.w - MAP_SIZE.width * s) / 2,
          ty: align === 'top' ? a.y : a.y + (a.h - MAP_SIZE.height * s) / 2,
        })
      } else {
        setView(viewRef.current)
      }
    })
    ro.observe(el)
    return () => ro.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [setView])

  useImperativeHandle(
    ref,
    () => ({
      centerOn(p, minZoom = 2.5) {
        const v = viewRef.current
        if (!v) return
        const a = visible()
        const s = Math.max(v.s, fitScale() * minZoom)
        setView({ s, tx: a.x + a.w / 2 - p.x * s, ty: a.y + a.h / 2 - p.y * s })
      },
    }),
    [setView],
  )

  const local = (e: { clientX: number; clientY: number }): Pixel => {
    const r = box.current!.getBoundingClientRect()
    return { x: e.clientX - r.left, y: e.clientY - r.top }
  }

  const onPointerDown = (e: React.PointerEvent) => {
    box.current!.setPointerCapture(e.pointerId)
    pointers.current.set(e.pointerId, local(e))
    tap.current = pointers.current.size === 1 ? { x: e.clientX, y: e.clientY, moved: false } : null
  }

  const onPointerMove = (e: React.PointerEvent) => {
    const ps = pointers.current
    const prev = ps.get(e.pointerId)
    if (!prev || !viewRef.current) return
    if (tap.current && Math.hypot(e.clientX - tap.current.x, e.clientY - tap.current.y) > TAP_SLOP) {
      tap.current.moved = true
    }
    const before = [...ps.values()]
    ps.set(e.pointerId, local(e))
    const after = [...ps.values()]

    if (after.length === 1) {
      const v = viewRef.current
      setView({ ...v, tx: v.tx + after[0].x - prev.x, ty: v.ty + after[0].y - prev.y })
    } else if (after.length >= 2) {
      const [a0, b0] = before
      const [a1, b1] = after
      const d0 = Math.hypot(b0.x - a0.x, b0.y - a0.y)
      const d1 = Math.hypot(b1.x - a1.x, b1.y - a1.y)
      const m0 = { x: (a0.x + b0.x) / 2, y: (a0.y + b0.y) / 2 }
      const m1 = { x: (a1.x + b1.x) / 2, y: (a1.y + b1.y) / 2 }
      if (d0 > 0) zoomAt(m0, d1 / d0, { x: m1.x - m0.x, y: m1.y - m0.y })
    }
  }

  const onPointerUp = (e: React.PointerEvent) => {
    pointers.current.delete(e.pointerId)
    if (e.type === 'pointerup' && tap.current && !tap.current.moved && pointers.current.size === 0) {
      onTap?.(document.elementFromPoint(e.clientX, e.clientY))
    }
    if (pointers.current.size === 0) tap.current = null
  }

  const onWheel = (e: React.WheelEvent) => zoomAt(local(e), Math.exp(-e.deltaY * 0.0015))

  return (
    <div
      ref={box}
      className="campus-map"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onWheel={onWheel}
    >
      {view && (
        <svg width="100%" height="100%">
          <g transform={`translate(${view.tx} ${view.ty}) scale(${view.s})`}>
            <image href={MAP_IMAGE_URL} width={MAP_SIZE.width} height={MAP_SIZE.height} />
            {children?.(view.s)}
          </g>
        </svg>
      )}
    </div>
  )
}
