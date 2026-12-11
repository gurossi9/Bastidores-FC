import { ChevronDown, GraduationCap, RotateCcw } from 'lucide-react'
import { useState } from 'react'
import { safeScreen } from '../../data/shared/modes'
import { GUIDE_SECTIONS } from '../../data/tutorial/guide'
import { MENTOR, TOUR_TITLES } from '../../data/tutorial/tours'
import { useSharedStore } from '../../stores/sharedStore'
import { useTutorialStore } from '../../stores/tutorialStore'
import type { TourId } from '../../types/tutorial'
import { Modal } from '../shared/Modal'

/** Guia Rápido / Manual dos Bastidores: regras-chave e botão para rever o tour do modo atual. */
export function QuickGuideModal() {
  const open = useTutorialStore((s) => s.isHelpModalOpen)
  const closeHelp = useTutorialStore((s) => s.closeHelp)
  const startTour = useTutorialStore((s) => s.startTour)
  const screen = safeScreen(useSharedStore((s) => s.screen))
  const [openId, setOpenId] = useState<string | null>(GUIDE_SECTIONS[0]?.id ?? null)
  const tour: TourId | null = screen === 'agent' || screen === 'president' || screen === 'player' ? screen : screen === 'fans' ? 'ultras' : null

  return (
    <Modal open={open} title="Manual dos Bastidores" onClose={closeHelp} size="lg">
      <div className="p-5 sm:p-6">
        <div className="flex items-center gap-3 pr-10">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-gold to-amber-900 font-display text-lg font-bold text-black ring-2 ring-gold/60 ring-offset-2 ring-offset-zinc-950">
            {MENTOR.initials}
          </div>
          <div className="min-w-0">
            <h2 className="font-display text-2xl leading-none font-bold tracking-wide text-white">Manual dos Bastidores</h2>
            <p className="mt-1 text-xs text-muted">Por {MENTOR.name}. Regra boa é regra que você decorou.</p>
          </div>
        </div>

        {tour ? (
          <button
            type="button"
            onClick={() => startTour(tour)}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-gold px-4 py-3 text-sm font-semibold text-black transition hover:bg-amber-400 focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none"
          >
            <RotateCcw size={16} aria-hidden="true" /> Rever Tutorial: {TOUR_TITLES[tour]}
          </button>
        ) : (
          <p className="mt-4 flex items-start gap-2 rounded-xl border border-white/10 bg-white/[0.03] p-3 text-xs text-muted">
            <GraduationCap size={14} className="mt-0.5 shrink-0 text-gold" aria-hidden="true" />
            Entre em um dos quatro modos para rever o tour guiado daquele modo.
          </p>
        )}

        <ul className="mt-4 space-y-2">
          {GUIDE_SECTIONS.map((section) => {
            const expanded = openId === section.id
            return (
              <li key={section.id} className="rounded-2xl border border-white/10 bg-white/[0.03]">
                <button
                  type="button"
                  onClick={() => setOpenId(expanded ? null : section.id)}
                  aria-expanded={expanded}
                  className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left font-display text-base font-bold tracking-wide text-white focus-visible:ring-2 focus-visible:ring-gold focus-visible:outline-none"
                >
                  {section.title}
                  <ChevronDown size={16} className={`shrink-0 text-muted transition ${expanded ? 'rotate-180' : ''}`} aria-hidden="true" />
                </button>
                {expanded ? (
                  <ul className="space-y-2 px-4 pb-4 text-sm leading-relaxed text-zinc-300">
                    {section.tips.map((tip) => (
                      <li key={tip} className="flex gap-2">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-gold" aria-hidden="true" />
                        <span>{tip}</span>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </li>
            )
          })}
        </ul>
      </div>
    </Modal>
  )
}
