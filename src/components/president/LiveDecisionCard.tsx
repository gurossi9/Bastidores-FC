import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { Timer } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { DECISION_SECONDS, type LiveDecision, type LiveDecisionOption } from '../../data/president/liveDecisions'

gsap.registerPlugin(useGSAP)

/** Cartão de decisão rápida: o jogo pausa e o relógio corre. Sem resposta, vale a primeira opção. */
export function LiveDecisionCard({ decision, onChoose }: { decision: LiveDecision; onChoose: (o: LiveDecisionOption) => void }) {
  const [left, setLeft] = useState(DECISION_SECONDS)
  const root = useRef<HTMLDivElement>(null)
  const done = useRef(false)

  const choose = (o: LiveDecisionOption) => {
    if (done.current) return
    done.current = true
    onChoose(o)
  }

  useEffect(() => {
    const id = window.setInterval(() => setLeft((l) => Math.max(0, l - 0.1)), 100)
    return () => window.clearInterval(id)
  }, [])
  useEffect(() => {
    if (left <= 0) choose(decision.options[0])
  }, [left]) // eslint-disable-line react-hooks/exhaustive-deps

  useGSAP(
    () => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
      gsap.from('.dec-card', { y: 30, autoAlpha: 0, scale: 0.95, duration: 0.4, ease: 'back.out(1.7)' })
    },
    { scope: root },
  )

  const pct = (left / DECISION_SECONDS) * 100
  const urgent = left <= 3
  return (
    <div ref={root} className="mt-3" role="alertdialog" aria-labelledby="dec-title" aria-describedby="dec-text">
      <div className={`dec-card rounded-2xl border p-3 ${urgent ? 'border-crisis/70 bg-crisis/10' : 'border-gold/60 bg-gold/10'}`}>
        <div className="flex items-center gap-2">
          <Timer size={16} className={urgent ? 'animate-pulse text-crisis' : 'text-gold'} aria-hidden="true" />
          <h3 id="dec-title" className="flex-1 font-display text-lg leading-none tracking-wide">
            {decision.title}
          </h3>
          <span className={`font-mono text-sm font-bold tabular-nums ${urgent ? 'text-crisis' : 'text-gold'}`} aria-live="off">
            {Math.ceil(left)}s
          </span>
        </div>
        <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-white/10">
          <div className={`h-full ${urgent ? 'bg-crisis' : 'bg-gold'}`} style={{ width: `${pct}%`, transition: 'width 100ms linear' }} />
        </div>
        <p id="dec-text" className="mt-2 text-xs text-zinc-300">
          {decision.text}
        </p>
        <div className="mt-2 grid gap-1.5 sm:grid-cols-3">
          {decision.options.map((o, i) => (
            <button
              key={o.label}
              type="button"
              onClick={() => choose(o)}
              autoFocus={i === 0}
              className="min-h-11 rounded-xl border border-line bg-black/40 px-2.5 py-1.5 text-left text-xs transition hover:border-gold/70 focus-visible:border-gold focus-visible:outline-none"
            >
              <span className="block font-semibold text-zinc-100">{o.label}</span>
              <span className="block text-[10px] text-muted">{o.hint}</span>
            </button>
          ))}
        </div>
        <p className="mt-1.5 text-[10px] text-muted">Se o tempo acabar: “{decision.options[0].label}”.</p>
      </div>
    </div>
  )
}
