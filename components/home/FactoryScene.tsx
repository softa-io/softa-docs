'use client'

import { useEffect, useRef, type ReactNode } from 'react'
import type { HomeMessages } from '../../i18n/types'
import styles from './FactoryScene.module.css'
import { usePrefersReducedMotion } from './usePrefersReducedMotion'

/*
 * Isometric "production line" for the homepage hero: metadata goes into a
 * machine, passes the UI / OpenAPI / approval stations on a belt, and comes
 * out as a running system — all standing on the governance slab.
 *
 * World units are converted to SVG pixels with a standard 30° isometric
 * projection. Every colour is a CSS variable (see `style.css`), so the scene
 * follows light/dark mode without re-rendering.
 */

const S = 34
const C = Math.cos(Math.PI / 6)
type V3 = [number, number, number]

const P = (x: number, y: number, z: number): [number, number] => [(x - y) * C * S, ((x + y) * 0.5 - z) * S]
const pts = (a: V3[]) => a.map(p => P(...p).map(n => n.toFixed(1)).join(',')).join(' ')
const shade = (v: string, pct: number) =>
  pct === 0 ? `var(${v})` : `color-mix(in srgb, var(${v}) ${100 - pct}%, black)`

type BoxProps = { at: V3; size: V3; color: string; l?: number; r?: number }

/** A cuboid: front-left face (y = max), front-right face (x = max), top. */
function Box({ at: [x, y, z], size: [w, d, h], color, l = 12, r = 26 }: BoxProps) {
  return (
    <g>
      <polygon points={pts([[x, y + d, z], [x + w, y + d, z], [x + w, y + d, z + h], [x, y + d, z + h]])} style={{ fill: shade(color, l) }} />
      <polygon points={pts([[x + w, y, z], [x + w, y + d, z], [x + w, y + d, z + h], [x + w, y, z + h]])} style={{ fill: shade(color, r) }} />
      <polygon points={pts([[x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h]])} style={{ fill: shade(color, 0) }} />
    </g>
  )
}

const matrix = (a: number, b: number, c: number, d: number, [e, f]: [number, number]) =>
  `matrix(${a} ${b} ${c} ${d} ${e.toFixed(1)} ${f.toFixed(1)})`

/** 2D drawing planes laid onto box faces; 1 local unit = 1 world unit. */
function Face({ kind, at, children }: { kind: 'left' | 'right' | 'top'; at: V3; children: ReactNode }) {
  const o = P(...at)
  const t =
    kind === 'left'
      ? matrix(C * S, 0.5 * S, 0, S, o) // plane y = const, u → +x, v → down
      : kind === 'right'
        ? matrix(C * S, -0.5 * S, 0, S, o) // plane x = const, u → −y, v → down
        : matrix(C * S, 0.5 * S, -C * S, 0.5 * S, o) // plane z = const, u → +x, v → +y
  return <g transform={t}>{children}</g>
}

const Z = 1.1 // slab height
const STATIONS = [7.2, 11.4, 15.6]
const BELT = { x0: 5.1, x1: 20.2, y: 4, z: Z + 0.5 }
const PACKETS = 6
const PACKET_LOOP_MS = 7000
const MONO = 'ui-monospace, SFMono-Regular, Menlo, monospace'

// Extremes of the drawing, used for a tight viewBox (bottom flush with the next section).
const VIEWBOX = (() => {
  const corners: V3[] = [
    [0, 0, 0], [24, 0, 0], [0, 9, 0], [24, 9, 0],
    [1.6, 3.2, Z + 4.1], [7.4, 1.0, Z + 3.75]
  ]
  const xs = corners.map(c => P(...c)[0])
  const ys = corners.map(c => P(...c)[1])
  const minX = Math.min(...xs) - 20
  const minY = Math.min(...ys) - 24
  return `${minX.toFixed(0)} ${minY.toFixed(0)} ${(Math.max(...xs) + 20 - minX).toFixed(0)} ${(Math.max(...ys) - minY).toFixed(0)}`
})()

function Station({ x, label, children }: { x: number; label: string; children: ReactNode }) {
  return (
    <g>
      <Box at={[x, 0.8, Z]} size={[3.2, 2, 0.35]} color="--softa-belt" />
      <Box at={[x + 0.2, 1.0, Z + 0.35]} size={[2.8, 0.5, 3.4]} color="--softa-machine" l={6} r={20} />
      <Face kind="left" at={[x + 0.2, 1.5, Z + 3.75]}>
        <rect x={0.18} y={0.2} width={2.44} height={2.5} rx={0.08} style={{ fill: 'var(--softa-machine-panel)' }} />
        {children}
        <text x={1.4} y={3.15} fontSize={0.36} textAnchor="middle" fontWeight={700} style={{ fill: 'var(--softa-scene-label)' }}>
          {label}
        </text>
      </Face>
    </g>
  )
}

export function FactoryScene({ copy }: { copy: HomeMessages['factory'] }) {
  const reduced = usePrefersReducedMotion()
  const svgRef = useRef<SVGSVGElement>(null)
  const packetRefs = useRef<(SVGGElement | null)[]>([])
  const animate = !reduced

  // Packets ride the belt; the loop only runs while the scene is on screen.
  useEffect(() => {
    const place = (t: number) => {
      packetRefs.current.forEach((g, i) => {
        if (!g) return
        const u = (t / PACKET_LOOP_MS + i / PACKETS) % 1
        const [sx, sy] = P(BELT.x0 + (BELT.x1 - BELT.x0) * u, BELT.y, BELT.z)
        g.setAttribute('transform', `translate(${sx.toFixed(1)} ${sy.toFixed(1)})`)
        g.style.opacity = String(u < 0.03 ? u / 0.03 : u > 0.96 ? (1 - u) / 0.04 : 1)
      })
    }
    place(0)
    if (!animate || !svgRef.current) return

    let raf = 0
    let visible = false
    const frame = (t: number) => {
      place(t)
      raf = requestAnimationFrame(frame)
    }
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !visible) raf = requestAnimationFrame(frame)
      if (!entry.isIntersecting) cancelAnimationFrame(raf)
      visible = entry.isIntersecting
    })
    io.observe(svgRef.current)
    return () => {
      io.disconnect()
      cancelAnimationFrame(raf)
    }
  }, [animate])

  return (
    <svg ref={svgRef} className={styles.scene} viewBox={VIEWBOX} role="img" aria-label={copy.aria}>
      {/* governance slab */}
      <Box at={[0, 0, 0]} size={[24, 9, Z]} color="--softa-base" l={18} r={35} />
      <Face kind="left" at={[0, 9, Z]}>
        <text x={0.8} y={0.72} fontSize={0.5} fontWeight={600} style={{ fill: 'var(--softa-base-muted)' }}>
          {copy.foundation}
        </text>
      </Face>
      <Face kind="top" at={[0, 0, Z]}>
        {Array.from({ length: 23 }, (_, i) => (
          <line key={`v${i}`} x1={i + 1} y1={0} x2={i + 1} y2={9} stroke="#ffffff10" strokeWidth={0.04} />
        ))}
        {Array.from({ length: 8 }, (_, j) => (
          <line key={`h${j}`} x1={0} y1={j + 1} x2={24} y2={j + 1} stroke="#ffffff10" strokeWidth={0.04} />
        ))}
      </Face>

      {/* stations, back row */}
      <Station x={STATIONS[0]} label={copy.stations.ui}>
        {copy.formLabels.map((t, i) => (
          <g key={t}>
            <text x={0.35} y={0.55 + i * 0.72} fontSize={0.2} fill="#8A8FA8">{t}</text>
            <rect x={0.35} y={0.62 + i * 0.72} width={2.1} height={0.3} rx={0.05} fill="#fff" stroke="#D7DAEA" strokeWidth={0.03} />
            <rect x={0.4} y={0.7 + i * 0.72} width={animate ? 0 : 1.3} height={0.14} rx={0.03} opacity={0.5} style={{ fill: 'var(--softa-accent)' }}>
              {animate && (
                <animate attributeName="width" values="0;1.3;1.3;0" keyTimes="0;.3;.9;1" dur="4s" begin={`${i * 0.5}s`} repeatCount="indefinite" />
              )}
            </rect>
          </g>
        ))}
      </Station>
      <Station x={STATIONS[1]} label={copy.stations.api}>
        {['POST createOne', 'POST searchPage', 'GET  readOne', 'POST updateOne', copy.moreEndpoints].map((t, i) => (
          <g key={t}>
            <circle cx={0.42} cy={0.5 + i * 0.45} r={0.08} fill={i < 4 ? '#2BB673' : '#C9CCE0'} className={animate ? styles.led : undefined} style={{ animationDelay: `${i * 0.23}s` }} />
            <text x={0.62} y={0.57 + i * 0.45} fontSize={0.22} fill="#4A4F6A" fontFamily={MONO} xmlSpace="preserve">{t}</text>
          </g>
        ))}
      </Station>
      <Station x={STATIONS[2]} label={copy.stations.flow}>
        {copy.flowNodes.map((t, i) => {
          const y = 0.4 + i * 0.58
          return (
            <g key={t}>
              <rect x={0.75} y={y} width={1.3} height={0.36} rx={0.08} fill="#fff" stroke="#D7DAEA" strokeWidth={0.03}>
                {animate && (
                  <animate attributeName="stroke" values="#D7DAEA;#6D5BF7;#D7DAEA" dur="3.2s" begin={`${i * 0.8}s`} repeatCount="indefinite" />
                )}
              </rect>
              <text x={1.4} y={y + 0.25} fontSize={0.2} textAnchor="middle" fill="#4A4F6A">{t}</text>
              {i < 3 && <line x1={1.4} y1={y + 0.36} x2={1.4} y2={y + 0.58} stroke="#C9CCE0" strokeWidth={0.03} />}
            </g>
          )
        })}
      </Station>

      {/* belt */}
      <Box at={[5, 3.7, Z]} size={[15.5, 1.3, 0.5]} color="--softa-belt" l={15} r={30} />
      <Face kind="top" at={[5, 3.7, Z + 0.5]}>
        <g>
          {Array.from({ length: 31 }, (_, i) => (
            <rect key={i} x={i * 0.5} y={0.1} width={0.06} height={1.1} fill="#ffffff22" />
          ))}
          {animate && (
            <animateTransform attributeName="transform" type="translate" from="0 0" to=".5 0" dur=".6s" repeatCount="indefinite" />
          )}
        </g>
      </Face>

      {/* metadata machine, front-left */}
      <Box at={[0.8, 2.4, Z]} size={[4.2, 4.2, 0.4]} color="--softa-belt" />
      <Box at={[1.1, 2.7, Z + 0.4]} size={[3.6, 3.6, 3.2]} color="--softa-machine" l={6} r={20} />
      <Box at={[1.6, 3.2, Z + 3.6]} size={[2.6, 2.6, 0.5]} color="--softa-accent" l={15} r={30} />
      <Face kind="top" at={[1.6, 3.2, Z + 4.1]}>
        <text x={1.3} y={1.45} fontSize={0.5} textAnchor="middle" fontWeight={800} fill="#fff">{copy.metadata}</text>
      </Face>
      <Face kind="right" at={[4.7, 6.3, Z + 3.6]}>
        <text x={0.35} y={0.75} fontSize={0.36} fontWeight={700} fill="#141631">Expense</text>
        {['employeeId', 'amount', 'spendDate', 'status'].map((t, i) => (
          <text key={t} x={0.35} y={1.2 + i * 0.42} fontSize={0.24} fill="#6A6F8C" fontFamily={MONO}>{`· ${t}`}</text>
        ))}
      </Face>
      <Face kind="left" at={[1.1, 6.3, Z + 3.6]}>
        <rect x={0.4} y={0.5} width={2.8} height={0.25} rx={0.12} fill="#E9EAF5" />
        <rect x={0.4} y={0.5} width={animate ? 1 : 1.8} height={0.25} rx={0.12} style={{ fill: 'var(--softa-accent2)' }}>
          {animate && <animate attributeName="width" values=".3;2.8;.3" dur="2.4s" repeatCount="indefinite" />}
        </rect>
        <text x={0.4} y={1.3} fontSize={0.3} fill="#8A8FA8">{copy.modelTagline}</text>
      </Face>

      {/* packets on the belt (positioned by the effect above) */}
      {Array.from({ length: PACKETS }, (_, i) => (
        <g key={i} ref={el => { packetRefs.current[i] = el }}>
          <Box at={[0, 0, 0]} size={[0.7, 0.7, 0.55]} color="--softa-accent2" l={15} r={32} />
        </g>
      ))}

      {/* output crate, front-right */}
      <Box at={[20.6, 2.8, Z]} size={[3, 4.4, 0.3]} color="--softa-belt" />
      <Box at={[20.9, 3.1, Z + 0.3]} size={[2.4, 3.8, 2.2]} color="--softa-accent" l={15} r={30} />
      <Face kind="top" at={[20.9, 3.1, Z + 2.5]}>
        <text x={1.2} y={1.75} fontSize={0.38} textAnchor="middle" fontWeight={800} fill="#fff">{copy.output[0]}</text>
        <text x={1.2} y={2.3} fontSize={0.38} textAnchor="middle" fontWeight={800} fill="#fff">{copy.output[1]}</text>
      </Face>
    </svg>
  )
}
