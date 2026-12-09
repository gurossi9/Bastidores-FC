import { ChevronLeft, ChevronRight, Gift, X } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { MENTOR, TOUR_BONUS, TOUR_SCREEN, TOURS } from '../../data/tutorial/tours'
import { usePhoneStore } from '../../stores/phoneStore'
import { useSharedStore } from '../../stores/sharedStore'
import { useTutorialStore } from '../../stores/tutorialStore'
import type { TutorialPhoneApp } from '../../types/tutorial'

interface Box {
  top: number
  left: number
  width: number
  height: number
}

const PAD = 8
const PHONE_APPS: TutorialPhoneApp[] = ['zap', 'bank', 'plantao', 'contatos']

/** Primeiro elemento visível com algum dos `data-tutorial` pedidos. */
const findTarget = (targets: string[]): HTMLElement | null => {
  for (const name of targets) {
    const nodes = document.querySelectorAll<HTMLElement>(`[data-tutorial="${name}"]`)
    for (const el of Array.from(nodes)) {
      const r = el.getBoundingClientRect()
      if (r.width > 0 && r.height > 0) return el
    }
  }
  return null
}

/** Elementos fixos ou "grudados" no topo não precisam de scroll. */
const isPinned = (el: HTMLElement | null): boolean => {
  for (let node = el; node; node = node.parentElement) {
    const pos = getComputedStyle(node).position
    if (pos === 'fixed' || pos === 'sticky') return true
  }
  return false
}

const sameBox = (a: Box | null, b: Box | null): boolean =>
  a === b || (a !== null && b !== null && Math.abs(a.top - b.top) < 0.5 && Math.abs(a.left - b.left) < 0.5 && Math.abs(a.width - b.width) < 0.5 && Math.abs(a.height - b.height) < 0.5)

const reducedMotion = (): boolean => typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Tour guiado do Seu Zeca: escurece a tela e ilumina o elemento real do passo atual. */
export function TutorialOverlay() {
  const activeTour = useTutorialStore((s) => s.activeTour)
  const stepIndex = useTutorialStore((s) => s.currentStep)
  const claimed = useTutorialStore((s) => (s.activeTour === 'agent' ? s.agentBonusClaimed : s.activeTour === 'president' ? s.presidentBonusClaimed : false))
  const nextStep = useTutorialStore((s) => s.nextStep)
  const prevStep = useTutorialStore((s) => s.prevStep)
  const skipTour = useTutorialStore((s) => s.skipTour)
  const cancelTour = useTutorialStore((s) => s.cancelTour)
  const screen = useSharedStore((s) => s.screen)

  const steps = activeTour ? TOURS[activeTour] : null
  const step = steps ? (steps[stepIndex] ?? null) : null
  const [box, setBox] = useState<Box | null>(null)
  const [confirmSkip, setConfirmSkip] = useState(false)
  const [viewport, setViewport] = useState({ w: window.innerWidth, h: window.innerHeight })
  const nextRef = useRef<HTMLButtonElement>(null)
  const skipRef = useRef<HTMLButtonElement>(null)
  const targetRef = useRef<HTMLElement | null>(null)
  const tall = useRef(false)

  // Saiu do modo no meio do tour: encerra sem marcar como visto.
  useEffect(() => {
    if (activeTour && screen !== TOUR_SCREEN[activeTour]) cancelTour()
  }, [activeTour, screen, cancelTour])

  useEffect(() => setConfirmSkip(false), [stepIndex, activeTour])

  // Celular aberto durante o passo do celular, alternando entre os apps.
  const wantsPhone = Boolean(step?.phone)
  useEffect(() => {
    if (!wantsPhone) return
    const phone = usePhoneStore.getState()
    phone.setApp('zap')
    phone.setOpen(true)
    let i = 0
    const t = window.setInterval(() => {
      i = (i + 1) % PHONE_APPS.length
      usePhoneStore.getState().setApp(PHONE_APPS[i] ?? 'zap')
    }, 2600)
    return () => {
      window.clearInterval(t)
      usePhoneStore.getState().setOpen(false)
    }
  }, [wantsPhone])

  // Localiza o alvo (a aba pode ainda estar montando), rola até ele e acompanha a posição.
  const targetsKey = step ? step.targets.join('|') : ''
  useEffect(() => {
    if (!step) return
    let cancelled = false
    let tries = 0
    let scrolled = false
    targetRef.current = null

    const measure = () => {
      if (cancelled) return
      let el = targetRef.current
      if (!el || !el.isConnected) {
        el = findTarget(step.targets)
        targetRef.current = el
        scrolled = false
      }
      if (!el) {
        tries += 1
        if (tries > 25) setBox(null)
        return
      }
      const r = el.getBoundingClientRect()
      const vh = window.innerHeight
      tall.current = r.height > vh * 0.45
      if (!scrolled) {
        scrolled = true
        if (!isPinned(el)) {
          const behavior: ScrollBehavior = reducedMotion() ? 'auto' : 'smooth'
          if (tall.current) window.scrollTo({ top: Math.max(0, r.top + window.scrollY - 150), behavior })
          else el.scrollIntoView({ behavior, block: 'center' })
        }
      }
      const maxH = tall.current ? Math.max(110, vh - 150 - 330) : Infinity
      const top = Math.max(4, r.top - PAD)
      const left = Math.max(4, r.left - PAD)
      const next: Box = {
        top,
        left,
        width: Math.min(window.innerWidth - left - 4, r.width + PAD * 2),
        height: Math.min(r.height + PAD * 2, maxH, vh - top - 4),
      }
      setBox((prev) => (sameBox(prev, next) ? prev : next))
    }

    measure()
    const id = window.setInterval(measure, 120)
    const onResize = () => {
      setViewport({ w: window.innerWidth, h: window.innerHeight })
      measure()
    }
    window.addEventListener('resize', onResize)
    window.addEventListener('scroll', measure, true)
    return () => {
      cancelled = true
      window.clearInterval(id)
      window.removeEventListener('resize', onResize)
      window.removeEventListener('scroll', measure, true)
    }
  }, [step, targetsKey])

  // Foco no botão principal a cada passo.
  useEffect(() => {
    if (step) nextRef.current?.focus()
  }, [step])

  const advance = useCallback(() => nextStep(), [nextStep])

  useEffect(() => {
    if (!step) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        setConfirmSkip(true)
      } else if (e.key === 'ArrowRight' && !confirmSkip) {
        e.preventDefault()
        advance()
      } else if (e.key === 'ArrowLeft' && !confirmSkip) {
        e.preventDefault()
        prevStep()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [step, confirmSkip, advance, prevStep])

  useEffect(() => {
    if (confirmSkip) skipRef.current?.focus()
  }, [confirmSkip])

  if (!activeTour || !steps || !step || screen !== TOUR_SCREEN[activeTour]) return null

  const last = stepIndex === steps.length - 1
  const bonus = TOUR_BONUS[activeTour]
  const centerY = box ? box.top + box.height / 2 : 0
  const cardAtTop = box !== null && !tall.current && centerY > viewport.h * 0.55

  return (
    <div className="fixed inset-0 z-[90]" role="presentation">
      {/* Bloqueia cliques na tela por baixo enquanto o tour roda. */}
      <div className="absolute inset-0" aria-hidden="true" />
      {box ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute rounded-2xl ring-2 ring-gold transition-[top,left,width,height] duration-300 ease-out motion-reduce:transition-none"
          style={{ top: box.top, left: box.left, width: box.width, height: box.height, boxShadow: '0 0 0 9999px rgb(0 0 0 / 0.78), 0 0 24px 2px rgb(245 158 11 / 0.55)' }}
        />
      ) : (
        <div className="absolute inset-0 bg-black/80" aria-hidden="true" />
      )}

      <div
        role="dialog"
        aria-modal="true"
        aria-label={`${MENTOR.name}: passo ${stepIndex + 1} de ${steps.length}`}
        className={`absolute left-1/2 w-[min(440px,calc(100vw-1.5rem))] -translate-x-1/2 rounded-3xl border border-gold/30 bg-zinc-950/97 p-4 shadow-[0_24px_70px_-10px_rgb(0_0_0/0.95)] sm:p-5 ${
          cardAtTop ? 'top-[max(0.75rem,env(safe-area-inset-top))]' : 'bottom-[max(0.75rem,env(safe-area-inset-bottom))]'
        }`}
      >
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-gold to-amber-900 font-display text-base font-bold text-black ring-2 ring-gold/60 ring-offset-2 ring-offset-zinc-950">
            {MENTOR.initials}
          </div>
          <div className="min-w-0 flex-1">
            <div className="truncate font-display text-lg leading-none font-bold tracking-wide text-gold">{MENTOR.name}</div>
            <div className="truncate text-[11px] text-muted">{MENTOR.role}</div>
          </div>
          <div className="font-mono text-xs text-muted tabular-nums" aria-hidden="true">
            {stepIndex + 1}/{steps.length}
          </div>
        </div>

        <div className="mt-2 flex gap-1" aria-hidden="true">
          {steps.map((s, i) => (
            <span key={s.id} className={`h-1 flex-1 rounded-full ${i <= stepIndex ? 'bg-gold' : 'bg-white/15'}`} />
          ))}
        </div>

        <div aria-live="polite" className="mt-3">
          <h2 className="font-display text-xl leading-tight font-bold text-white">{step.title}</h2>
          <p className="mt-1.5 max-h-[34vh] overflow-y-auto text-sm leading-relaxed text-zinc-300">{step.body}</p>
        </div>

        {last && bonus ? (
          <div className="mt-3 flex items-start gap-2 rounded-xl border border-money/40 bg-money/10 px-3 py-2 text-xs text-money">
            <Gift size={14} className="mt-0.5 shrink-0" aria-hidden="true" />
            <span>
              <strong>{bonus.label}:</strong> {bonus.description}
              {claimed ? ' (já recebido nesta carreira)' : ''}
            </span>
          </div>
        ) : null}

        {confirmSkip ? (
          <div className="mt-4 rounded-2xl border border-crisis/40 bg-crisis/10 p-3">
            <p className="text-sm text-white">Pular o tutorial mesmo? Você perde o bônus por enquanto, mas pode rever tudo pelo botão ? do topo.</p>
            <div className="mt-3 flex gap-2">
              <button
                ref={skipRef}
                type="button"
                onClick={skipTour}
                className="flex-1 rounded-xl bg-crisis px-3 py-2.5 text-sm font-semibold text-white transition hover:bg-red-400 focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none"
              >
                Sim, pular
              </button>
              <button
                type="button"
                onClick={() => setConfirmSkip(false)}
                className="flex-1 rounded-xl border border-white/15 px-3 py-2.5 text-sm text-white transition hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none"
              >
                Continuar
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-4 flex items-center gap-2">
            <button
              type="button"
              onClick={() => setConfirmSkip(true)}
              className="flex items-center gap-1 rounded-xl px-2 py-2.5 text-xs text-muted transition hover:text-white focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none"
            >
              <X size={14} aria-hidden="true" /> Pular Tutorial
            </button>
            <div className="flex-1" />
            {stepIndex > 0 ? (
              <button
                type="button"
                onClick={prevStep}
                aria-label="Passo anterior"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 text-white transition hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none"
              >
                <ChevronLeft size={18} aria-hidden="true" />
              </button>
            ) : null}
            <button
              ref={nextRef}
              type="button"
              onClick={advance}
              className="flex items-center gap-1.5 rounded-xl bg-gold px-4 py-2.5 text-sm font-semibold text-black transition hover:bg-amber-400 focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none"
            >
              {last ? 'Concluir' : 'Próximo'}
              <ChevronRight size={16} aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
