import type { ReactNode } from 'react'
import type { AccentColor } from '../../types/game'

const FILL: Record<AccentColor, { on: string; glow: string; text: string }> = {
  money: { on: 'bg-money', glow: 'shadow-[0_0_6px_rgb(16_185_129/0.8)]', text: 'text-money' },
  gold: { on: 'bg-gold', glow: 'shadow-[0_0_6px_rgb(245_158_11/0.8)]', text: 'text-gold' },
  vip: { on: 'bg-vip', glow: 'shadow-[0_0_6px_rgb(59_130_246/0.8)]', text: 'text-vip' },
  crisis: { on: 'bg-crisis', glow: 'shadow-[0_0_6px_rgb(239_68_68/0.9)]', text: 'text-crisis' },
}

export interface StatBarProps {
  value: number
  max?: number
  accent: AccentColor
  /** Quantidade de segmentos (padrão 10). */
  segments?: number
  /** A partir deste percentual a barra vira vermelha e pulsa (ex.: PF, pressão). */
  dangerAt?: number
  /** Inverte o perigo: abaixo deste percentual pulsa (ex.: aprovação baixa). */
  dangerBelow?: number
  label?: string
  icon?: ReactNode
  /** Texto do valor à direita do rótulo. */
  display?: string
  className?: string
}

/** Barra segmentada com brilho; pulsa em vermelho quando entra na faixa de perigo. */
export function StatBar({
  value,
  max = 100,
  accent,
  segments = 10,
  dangerAt,
  dangerBelow,
  label,
  icon,
  display,
  className = '',
}: StatBarProps) {
  const pct = max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0
  const danger = (dangerAt !== undefined && pct >= dangerAt) || (dangerBelow !== undefined && pct < dangerBelow)
  const tone = FILL[danger ? 'crisis' : accent]
  const lit = pct / (100 / segments)

  return (
    <div className={className}>
      {label || display ? (
        <div className="mb-1 flex items-center justify-between gap-1 text-[11px]">
          <span className="flex min-w-0 items-center gap-1 truncate text-muted">
            {icon}
            {label}
          </span>
          {display ? <span className={`font-mono font-bold ${danger ? tone.text : 'text-white'}`}>{display}</span> : null}
        </div>
      ) : null}
      <div
        className={`flex gap-[2px] rounded-sm ${danger ? 'animate-danger-glow' : ''}`}
        role="meter"
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={Math.round(value)}
        aria-label={label}
      >
        {Array.from({ length: segments }, (_, i) => {
          const fill = Math.max(0, Math.min(1, lit - i))
          return (
            <span key={i} className="relative h-1.5 flex-1 overflow-hidden rounded-[2px] bg-white/[0.07]">
              {fill > 0 ? (
                <span
                  className={`absolute inset-y-0 left-0 ${tone.on} ${fill === 1 ? tone.glow : ''} transition-all duration-500`}
                  style={{ width: `${fill * 100}%` }}
                />
              ) : null}
            </span>
          )
        })}
      </div>
    </div>
  )
}
