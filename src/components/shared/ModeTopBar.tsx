import { ArrowLeft, RotateCcw } from 'lucide-react'
import type { AccentColor } from '../../types/game'
import { HelpButton } from '../tutorial/HelpButton'
import { ACCENTS } from './accent'

interface ModeTopBarProps {
  title: string
  subtitle: string
  accent: AccentColor
  onBack: () => void
  onReset?: () => void
}

export function ModeTopBar({ title, subtitle, accent, onBack, onReset }: ModeTopBarProps) {
  const a = ACCENTS[accent]
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-bg/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-5xl items-center gap-3 px-4 py-3">
        <button
          type="button"
          onClick={onBack}
          className="flex items-center gap-1.5 rounded-xl border border-line bg-card px-3 py-2 text-sm text-muted transition hover:text-white focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none"
        >
          <ArrowLeft size={16} aria-hidden="true" />
          <span className="hidden sm:inline">Hub</span>
        </button>
        <div className="min-w-0 flex-1">
          <div className={`truncate font-display text-xl leading-none tracking-wide ${a.text}`}>{title}</div>
          <div className="truncate text-xs text-muted">{subtitle}</div>
        </div>
        <HelpButton />
        {onReset ? (
          <button
            type="button"
            onClick={onReset}
            className="flex items-center gap-1.5 rounded-xl border border-line px-3 py-2 text-xs text-muted transition hover:border-crisis/50 hover:text-crisis focus-visible:ring-2 focus-visible:ring-crisis focus-visible:outline-none"
          >
            <RotateCcw size={14} aria-hidden="true" />
            <span className="hidden sm:inline">Nova carreira</span>
          </button>
        ) : null}
      </div>
    </header>
  )
}
