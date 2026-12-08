import { useId, type ReactNode } from 'react'
import { REAL_CLUBS } from '../../data/realClubs'
import { seeded } from '../../lib/football'
import { BADGE_PATTERNS, type BadgePattern, type RealClub } from '../../types/clubs'
import type { ClubColors } from '../../types/president'

/**
 * Escudos vetoriais genéricos: forma geométrica, padrão de cores (listras, faixas, cruz, etc.),
 * estrelas de títulos e sigla. Nunca desenha símbolos ou logotipos registrados, só geometria e cores.
 */

export type BadgeShape = 'classic' | 'round' | 'french'

/** Contornos (viewBox 100 × 120). */
const SHAPES: Record<BadgeShape, string> = {
  classic: 'M50 3 L94 14 L94 58 C94 88 74 106 50 117 C26 106 6 88 6 58 L6 14 Z',
  round: 'M50 8 C76 8 94 26 94 56 C94 88 74 110 50 116 C26 110 6 88 6 56 C6 26 24 8 50 8 Z',
  french: 'M8 6 L92 6 L92 70 C92 94 72 108 50 116 C28 108 8 94 8 70 Z',
}

/** Contorno interno (filete) de cada forma. */
const INNER: Record<BadgeShape, string> = {
  classic: 'M50 11 L87 20 L87 58 C87 84 70 99 50 109 C30 99 13 84 13 58 L13 20 Z',
  round: 'M50 15 C72 15 87 31 87 56 C87 84 70 102 50 108 C30 102 13 84 13 56 C13 31 28 15 50 15 Z',
  french: 'M15 13 L85 13 L85 70 C85 90 68 101 50 108 C32 101 15 90 15 70 Z',
}

function PatternFill({ pattern, primary, secondary, tertiary }: { pattern: BadgePattern; primary: string; secondary: string; tertiary: string }) {
  const parts: ReactNode[] = [<rect key="bg" x="0" y="0" width="100" height="120" fill={primary} />]
  switch (pattern) {
    case 'vertical':
      for (let i = 1; i < 7; i += 2) parts.push(<rect key={`v${i}`} x={i * 14.3} y="0" width="14.3" height="120" fill={secondary} />)
      break
    case 'horizontal':
      for (let i = 1; i < 8; i += 2) parts.push(<rect key={`h${i}`} x="0" y={i * 15} width="100" height="15" fill={secondary} />)
      break
    case 'band':
      parts.push(<rect key="band" x="0" y="44" width="100" height="22" fill={secondary} />)
      if (tertiary !== secondary) parts.push(<rect key="band2" x="0" y="66" width="100" height="8" fill={tertiary} />)
      break
    case 'sash':
      parts.push(<polygon key="sash" points="0,18 22,0 100,92 100,120 82,120 0,34" fill={secondary} />)
      if (tertiary !== secondary) parts.push(<polygon key="sash2" points="0,34 82,120 70,120 0,46" fill={tertiary} />)
      break
    case 'diagonal':
      parts.push(<polygon key="diag" points="100,0 100,120 0,120" fill={secondary} />)
      break
    case 'cross':
      parts.push(<rect key="cv" x="40" y="0" width="20" height="120" fill={secondary} />)
      parts.push(<rect key="ch" x="0" y="36" width="100" height="20" fill={secondary} />)
      if (tertiary !== secondary) parts.push(<rect key="cc" x="45" y="41" width="10" height="10" fill={tertiary} />)
      break
    case 'tricolor':
      parts.push(<rect key="t2" x="33.3" y="0" width="33.4" height="120" fill={secondary} />)
      parts.push(<rect key="t3" x="66.7" y="0" width="33.3" height="120" fill={tertiary} />)
      break
    case 'halves':
      parts.push(<rect key="half" x="50" y="0" width="50" height="120" fill={secondary} />)
      break
    case 'solid':
      parts.push(<rect key="chief" x="0" y="0" width="100" height="26" fill={secondary} opacity="0.9" />)
      break
  }
  return <>{parts}</>
}

/** Estrela de cinco pontas centrada em (cx, cy). */
const starPath = (cx: number, cy: number, r: number): string => {
  const pts: string[] = []
  for (let i = 0; i < 10; i++) {
    const rad = (Math.PI / 5) * i - Math.PI / 2
    const len = i % 2 === 0 ? r : r * 0.45
    pts.push(`${(cx + Math.cos(rad) * len).toFixed(2)},${(cy + Math.sin(rad) * len).toFixed(2)}`)
  }
  return `M${pts.join('L')}Z`
}

/** Luminância aproximada para escolher contorno claro ou escuro na sigla. */
const isLight = (hex: string): boolean => {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim())
  if (!m) return false
  const n = Number.parseInt(m[1] ?? '000000', 16)
  const r = (n >> 16) & 255
  const g = (n >> 8) & 255
  const b = n & 255
  return 0.299 * r + 0.587 * g + 0.114 * b > 186
}

export interface ClubBadgeProps {
  short: string
  colors: ClubColors
  /** Sobrescreve o padrão das cores (padrão: `colors.pattern` ou diagonal). */
  pattern?: BadgePattern
  shape?: BadgeShape
  size?: number
  /** Contorno dourado (clube do usuário). */
  highlight?: boolean
  /** Estrelas de títulos acima do escudo (0 a 5). */
  stars?: number
  title?: string
}

/** Escudo vetorial gerado: forma de escudo, padrão de cores do clube, estrelas e sigla. */
export function ClubBadge({ short, colors, pattern, shape = 'classic', size = 32, highlight = false, stars = 0, title }: ClubBadgeProps) {
  const uid = useId()
  const clipId = `${uid}-clip`
  const glossId = `${uid}-gloss`
  const p = pattern ?? colors.pattern ?? 'diagonal'
  const tertiary = colors.tertiary ?? colors.secondary
  const label = (short || '???').slice(0, 3).toUpperCase()
  const starCount = Math.max(0, Math.min(5, Math.round(stars)))
  const top = starCount > 0 ? 16 : 0
  const viewH = 120 + top
  const lightFill = isLight(colors.primary) && isLight(colors.secondary)
  const outline = highlight ? '#f59e0b' : '#0a0a0c'

  return (
    <svg
      width={size}
      height={(size * viewH) / 100}
      viewBox={`0 ${-top} 100 ${viewH}`}
      className="shrink-0 drop-shadow-[0_2px_4px_rgb(0_0_0/0.6)]"
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      {title ? <title>{title}</title> : null}
      <defs>
        <clipPath id={clipId}>
          <path d={SHAPES[shape]} />
        </clipPath>
        <linearGradient id={glossId} x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.32" />
          <stop offset="0.45" stopColor="#ffffff" stopOpacity="0.04" />
          <stop offset="1" stopColor="#000000" stopOpacity="0.28" />
        </linearGradient>
      </defs>
      {starCount > 0 ? (
        <g fill="#f5c542" stroke="#7c5a10" strokeWidth="0.8">
          {Array.from({ length: starCount }, (_, i) => {
            const spacing = 15
            const cx = 50 + (i - (starCount - 1) / 2) * spacing
            return <path key={i} d={starPath(cx, -6, 6.5)} />
          })}
        </g>
      ) : null}
      <g clipPath={`url(#${clipId})`}>
        <PatternFill pattern={p} primary={colors.primary} secondary={colors.secondary} tertiary={tertiary} />
        <rect x="0" y="0" width="100" height="120" fill={`url(#${glossId})`} />
      </g>
      <path d={INNER[shape]} fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="1.6" />
      <path d={SHAPES[shape]} fill="none" stroke={outline} strokeWidth={highlight ? 6 : 4.5} strokeLinejoin="round" />
      <text
        x="50"
        y="74"
        textAnchor="middle"
        fontFamily="'Rajdhani', 'Bebas Neue', Impact, sans-serif"
        fontWeight="700"
        fontSize={label.length > 2 ? 32 : 40}
        letterSpacing="0.5"
        fill={lightFill ? '#0a0a0c' : '#fafafa'}
        stroke={lightFill ? '#fafafa' : '#0a0a0c'}
        strokeWidth="5"
        paintOrder="stroke"
      >
        {label}
      </text>
    </svg>
  )
}

// ── Escudos de clubes que só existem pelo nome (mercado do Empresário, copas, adversários antigos)

const BY_NAME = new Map<string, RealClub>()
for (const c of REAL_CLUBS) {
  BY_NAME.set(c.name.toLowerCase(), c)
  BY_NAME.set(c.fullName.toLowerCase(), c)
}

/** Paleta segura para clubes fictícios: pares de cores com bom contraste. */
const GENERIC_PALETTE: [string, string][] = [
  ['#b91c1c', '#fafafa'],
  ['#1d4ed8', '#fafafa'],
  ['#15803d', '#fafafa'],
  ['#0a0a0c', '#fafafa'],
  ['#7a0026', '#fafafa'],
  ['#0b2a5b', '#f59e0b'],
  ['#ffd100', '#15803d'],
  ['#f58220', '#0a0a0c'],
  ['#5bc2e7', '#0b2a5b'],
  ['#6d28d9', '#fafafa'],
  ['#fafafa', '#b91c1c'],
  ['#14532d', '#ffd100'],
]

const SHAPE_LIST: BadgeShape[] = ['classic', 'round', 'french']

/** Sigla de três letras a partir do nome ("Atlético Várzea Grande" → "AVG"). */
export const shortFromName = (name: string): string => {
  const words = name
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .split(/[\s-]+/)
    .filter((w) => w.length > 2 || /^[A-Z]{2,}$/.test(w))
  if (words.length >= 3) return words.slice(0, 3).map((w) => w[0]).join('').toUpperCase()
  if (words.length === 2) return `${words[0]?.slice(0, 2) ?? ''}${words[1]?.[0] ?? ''}`.toUpperCase()
  return (words[0] ?? name).slice(0, 3).toUpperCase()
}

export interface BadgeIdentity {
  short: string
  colors: ClubColors
  shape: BadgeShape
}

/** Identidade visual estável de um clube a partir do nome: cores reais quando o clube está no banco, geradas quando é fictício. */
export const badgeForName = (name: string): BadgeIdentity => {
  const real = BY_NAME.get(name.trim().toLowerCase())
  if (real) {
    return {
      short: real.short,
      colors: { primary: real.primary, secondary: real.secondary, tertiary: real.tertiary, pattern: real.pattern },
      shape: 'classic',
    }
  }
  const pair = GENERIC_PALETTE[Math.floor(seeded(`${name}:cor`) * GENERIC_PALETTE.length)] ?? GENERIC_PALETTE[0]!
  const pattern = BADGE_PATTERNS[Math.floor(seeded(`${name}:padrao`) * BADGE_PATTERNS.length)] ?? 'diagonal'
  const shape = SHAPE_LIST[Math.floor(seeded(`${name}:forma`) * SHAPE_LIST.length)] ?? 'classic'
  return { short: shortFromName(name), colors: { primary: pair[0], secondary: pair[1], pattern }, shape }
}

/** Escudo de um clube conhecido só pelo nome. */
export function NamedClubBadge({ name, size = 24, highlight }: { name: string; size?: number; highlight?: boolean }) {
  const b = badgeForName(name)
  return <ClubBadge short={b.short} colors={b.colors} shape={b.shape} size={size} highlight={highlight} title={name} />
}
