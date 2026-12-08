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
    <section data-tutorial={tutorial} className={`glass rounded-3xl p-4 sm:p-5 ${className}`}>
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 font-display text-sm font-bold tracking-[0.18em] text-zinc-300 uppercase">
          {icon}
          {title}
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
    'inline-flex items-center justify-center gap-1.5 rounded-xl font-semibold transition active:scale-[0.97] focus-visible:ring-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-40 disabled:active:scale-100'
  const sizes = size === 'sm' ? 'px-2.5 py-1.5 text-xs' : 'px-3.5 py-2.5 text-sm'
  const variants: Record<Variant, string> = {
    solid: a.button,
    outline: `border ${a.border} ${a.text} hover:bg-white/5`,
    ghost: 'border border-line text-zinc-300 hover:bg-card-hover hover:text-white',
  }
  return (
    <button type="button" className={`${base} ${sizes} ${variants[variant]} ${a.ring} ${className}`} {...rest}>
      {children}
    </button>
  )
}

export function Pill({ children, accent, className = '' }: { children: ReactNode; accent?: AccentColor; className?: string }) {
  const cls = accent ? `${ACCENTS[accent].border} ${ACCENTS[accent].text} ${ACCENTS[accent].softBg}` : 'border-line text-zinc-300'
  return (
    <span className={`inline-flex items-center gap-1 rounded-lg border px-2 py-0.5 text-[11px] font-medium ${cls} ${className}`}>
      {children}
    </span>
  )
}

export function EmptyState({ icon, title, text }: { icon: ReactNode; title: string; text: string }) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed border-line px-4 py-8 text-center">
      <div className="text-muted">{icon}</div>
      <div className="mt-2 text-sm font-semibold">{title}</div>
      <div className="mt-1 max-w-xs text-xs text-muted">{text}</div>
    </div>
  )
}

export function MiniBar({ value, max = 100, accent }: { value: number; max?: number; accent: AccentColor }) {
  const pct = max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0
  return (
    <div className="h-1.5 overflow-hidden rounded-full bg-line" aria-hidden="true">
      <div
        className={`h-full rounded-full ${ACCENTS[accent].bar} shadow-[0_0_8px_currentColor] transition-all duration-500 ${ACCENTS[accent].text}`}
        style={{ width: `${pct}%` }}
      />
    </div>
  )
}
