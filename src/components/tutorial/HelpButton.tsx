import { HelpCircle } from 'lucide-react'
import { useTutorialStore } from '../../stores/tutorialStore'

/** Botão "?" dos cabeçalhos: abre o Manual dos Bastidores. */
export function HelpButton({ className = '' }: { className?: string }) {
  const openHelp = useTutorialStore((s) => s.openHelp)
  return (
    <button
      type="button"
      onClick={openHelp}
      aria-label="Ajuda: Manual dos Bastidores"
      title="Manual dos Bastidores"
      data-tutorial="help-button"
      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-muted transition hover:border-gold/50 hover:text-gold focus-visible:ring-2 focus-visible:ring-gold focus-visible:outline-none ${className}`}
    >
      <HelpCircle size={16} aria-hidden="true" />
    </button>
  )
}
