import type { ButtonHTMLAttributes, ReactNode } from 'react'
import type { AccentColor } from '../../types/game'
import { ACCENTS } from './accent'

export function Section({
  title,
  icon,
  action,
  children,
  className = '',
  tutorial,
}: {
  tutorial?: string
  title: string
  icon?: ReactNode
  action?: ReactNode
  children: ReactNode
  className?: string
}) {
  return (
    <section data-tutorial={tutorial} className={`glass rounded-[var(--radius-card)] p-4 sm:p-5 ${className}`}>
      <div className="mb-4 flex items-center justify-between gap-2">
        <h2 className="flex min-w-0 items-center gap-2.5 font-display text-[15px] font-bold tracking-[0.16em] text-zinc-200 uppercase">
          {icon ? (
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-white/8 bg-white/[0.04] text-zinc-300 [&>svg]:h-4 [&>svg]:w-4">
              {icon}
            </span>
          ) : (
            <span className="h-4 w-1 shrink-0 rounded-full bg-gold" aria-hidden="true" />
          )}
          <span className="truncate">{title}</span>
        </h2>
        {action}
      </div>
      {children}
    </section>
  )
}

type Variant = 'solid' | 'outline' | 'ghost'

interface ActionButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  accent?: AccentColor
  variant?: Variant
  size?: 'sm' | 'md'
}

export function ActionButton({
  accent = 'money',
  variant = 'solid',
  size = 'md',
  className = '',
  children,
  ...rest
}: ActionButtonProps) {
  const a = ACCENTS[accent]
  const base =
    'relative inline-flex items-center justify-center gap-1.5 rounded-xl font-semibold transition duration-200 ease-[var(--ease-out-expo)] active:scale-[0.97] focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-bg focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40 disabled:saturate-50 disabled:active:scale-100'
  const sizes = size === 'sm' ? 'min-h-9 px-3 py-1.5 text-xs' : 'min-h-11 px-4 py-2.5 text-sm'
  const variants: Record<Variant, string> = {
    solid: `${a.button} shadow-[inset_0_1px_0_rgb(255_255_255/0.25),0_6px_18px_-8px_currentColor]`,
    outline: `border ${a.border} ${a.text} hover:bg-white/[0.05]`,
    ghost: 'border border-line text-zinc-300 hover:border-line-strong hover:bg-card-hover hover:text-white',
  }
  return (
    <button type="button" className={`${base} ${sizes} ${variants[variant]} ${a.ring} ${className}`} {...rest}>
      {children}
    </button>
  )
}

export function Pill({ children, accent, className = '' }: { children: ReactNode; accent?: AccentColor; className?: string }) {
  const cls = accent ? `${ACCENTS[accent].border} ${ACCENTS[accent].text} ${ACCENTS[accent].softBg}` : 'border-line text-zinc-300 bg-white/[0.02]'
  return (
    <span className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-semibold tracking-wide ${cls} ${className}`}>
      {children}
    </span>
  )
}

export function EmptyState({ icon, title, text }: { icon: ReactNode; title: string; text: string }) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed border-line-strong/70 bg-white/[0.015] px-4 py-9 text-center">
      <div className="flex h-11 w-11 items-center justify-center rounded-full border border-white/8 bg-white/[0.04] text-muted">{icon}</div>
      <div className="mt-3 font-display text-lg font-bold tracking-wide">{title}</div>
      <div className="mt-1 max-w-xs text-xs leading-relaxed text-muted">{text}</div>
    </div>
  )
}

export function MiniBar({ value, max = 100, accent }: { value: number; max?: number; accent: AccentColor }) {
  const pct = max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0
  return (
    <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.06]" aria-hidden="true">
      <div
        className={`h-full rounded-full ${ACCENTS[accent].bar} shadow-[0_0_10px_currentColor] transition-[width] duration-700 ease-[var(--ease-out-expo)] ${ACCENTS[accent].text}`}
        style={{ width: `${pct}%` }}
      />
    </div>
  )
}
