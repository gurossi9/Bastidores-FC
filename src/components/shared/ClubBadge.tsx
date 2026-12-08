import { useId, type ReactNode } from 'react'
import type { BadgePattern } from '../../types/clubs'
import type { ClubColors } from '../../types/president'

/** Contorno do escudo (viewBox 100 × 120). */
const SHIELD = 'M50 3 L94 14 L94 58 C94 88 74 106 50 117 C26 106 6 88 6 58 L6 14 Z'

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
      parts.push(<path key="inner" d="M50 14 L84 22 L84 58 C84 82 68 97 50 106 C32 97 16 82 16 58 L16 22 Z" fill="none" stroke={secondary} strokeWidth="4" />)
      break
  }
  return <>{parts}</>
}

export interface ClubBadgeProps {
  short: string
  colors: ClubColors
  /** Sobrescreve o padrão das cores (padrão: `colors.pattern` ou diagonal). */
  pattern?: BadgePattern
  size?: number
  /** Contorno dourado (clube do usuário). */
  highlight?: boolean
  title?: string
}

/** Escudo vetorial gerado: forma de escudo, padrão de cores do clube e sigla. */
export function ClubBadge({ short, colors, pattern, size = 32, highlight = false, title }: ClubBadgeProps) {
  const clipId = useId()
  const p = pattern ?? colors.pattern ?? 'diagonal'
  const tertiary = colors.tertiary ?? colors.secondary
  const label = (short || '???').slice(0, 3)
  return (
    <svg
      width={size}
      height={size * 1.2}
      viewBox="0 0 100 120"
      className="shrink-0"
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      {title ? <title>{title}</title> : null}
      <defs>
        <clipPath id={clipId}>
          <path d={SHIELD} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clipId})`}>
        <PatternFill pattern={p} primary={colors.primary} secondary={colors.secondary} tertiary={tertiary} />
        <rect x="0" y="0" width="100" height="40" fill="rgba(255,255,255,0.10)" />
      </g>
      <path d={SHIELD} fill="none" stroke={highlight ? '#f59e0b' : '#09090b'} strokeWidth={highlight ? 6 : 4} strokeLinejoin="round" />
      <text
        x="50"
        y="72"
        textAnchor="middle"
        fontFamily="'Bebas Neue', Impact, sans-serif"
        fontSize={label.length > 2 ? 34 : 40}
        letterSpacing="1"
        fill="#fafafa"
        stroke="#09090b"
        strokeWidth="5"
        paintOrder="stroke"
      >
        {label}
      </text>
    </svg>
  )
}
