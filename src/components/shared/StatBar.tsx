import type { LucideIcon } from 'lucide-react'
import type { AccentColor } from '../../types/game'
import { clamp } from '../../lib/format'
import { ACCENTS } from './accent'

interface StatBarProps {
  label: string
  value: number
  max?: number
  accent: AccentColor
  icon: LucideIcon
  display?: string
}

export function StatBar({ label, value, max = 100, accent, icon: Icon, display }: StatBarProps) {
  const pct = max > 0 ? clamp((value / max) * 100, 0, 100) : 0
  const a = ACCENTS[accent]
  return (
    <div className="rounded-2xl border border-line bg-card p-3">
      <div className="mb-2 flex items-center justify-between gap-2 text-xs">
        <span className="flex items-center gap-1.5 font-medium text-muted">
          <Icon size={14} className={a.text} aria-hidden="true" />
          {label}
        </span>
        <span className="font-semibold tabular-nums">{display ?? `${Math.round(value)}/${max}`}</span>
      </div>
      <div
        className="h-2 overflow-hidden rounded-full bg-line"
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={Math.round(value)}
      >
        <div className={`h-full rounded-full ${a.bar} transition-all duration-500`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}

interface StatTileProps {
  label: string
  value: string
  accent: AccentColor
  icon: LucideIcon
  hint?: string
}

export function StatTile({ label, value, accent, icon: Icon, hint }: StatTileProps) {
  const a = ACCENTS[accent]
  return (
    <div className="rounded-2xl border border-line bg-card p-3">
      <div className="flex items-center gap-1.5 text-xs font-medium text-muted">
        <Icon size={14} className={a.text} aria-hidden="true" />
        {label}
      </div>
      <div className={`mt-1 text-lg font-bold tabular-nums ${a.text}`}>{value}</div>
      {hint ? <div className="mt-0.5 text-[11px] text-muted">{hint}</div> : null}
    </div>
  )
}
