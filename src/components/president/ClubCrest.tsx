import type { ClubColors } from '../../types/president'

export function ClubCrest({ short, colors, size = 56 }: { short: string; colors: ClubColors; size?: number }) {
  return (
    <div
      className="flex shrink-0 items-center justify-center rounded-2xl border-2 font-display tracking-wide"
      style={{
        width: size,
        height: size,
        fontSize: size * 0.38,
        background: `linear-gradient(135deg, ${colors.primary} 0 50%, ${colors.secondary} 50% 100%)`,
        borderColor: '#f59e0b',
        color: '#09090b',
        textShadow: '0 0 6px rgba(255,255,255,0.8)',
      }}
      aria-hidden="true"
    >
      {short || '???'}
    </div>
  )
}

export function RivalBadge({ short, color, size = 28 }: { short: string; color: string; size?: number }) {
  return (
    <span
      className="inline-flex shrink-0 items-center justify-center rounded-lg border border-line font-display text-[11px] tracking-wide"
      style={{ width: size, height: size, background: color, color: '#09090b', textShadow: '0 0 4px rgba(255,255,255,0.7)' }}
      aria-hidden="true"
    >
      {short}
    </span>
  )
}
