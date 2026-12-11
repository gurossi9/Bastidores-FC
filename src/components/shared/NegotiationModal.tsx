import { Handshake, Minus, Plus, Siren, Skull } from 'lucide-react'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { useEffect, useRef, useState } from 'react'
import { PERSONALITIES } from '../../lib/football'
import { evaluateOffer, fieldSatisfaction, formatFieldValue, type NegotiationField } from '../../lib/negotiation'
import { useNegotiationStore } from '../../stores/negotiationStore'
import { Modal } from './Modal'
import { ActionButton, Pill } from './ui'

const satisfactionTone = (f: NegotiationField): { cls: string; label: string } => {
  const s = fieldSatisfaction(f)
  if (s >= 0.98) return { cls: 'bg-money', label: 'Atende' }
  if (s >= 0.8) return { cls: 'bg-gold', label: 'Perto' }
  return { cls: 'bg-crisis', label: 'Longe' }
}

function FieldRow({ f, suffix, open }: { f: NegotiationField; suffix: string; open: boolean }) {
  const setValue = useNegotiationStore((s) => s.setValue)
  const tone = satisfactionTone(f)
  const unitSuffix = f.periodic ? suffix : ''
  const demand = f.illegal
    ? null
    : `${f.wants === 'more' ? 'Quer no mínimo' : 'Aceita no máximo'} ${formatFieldValue(f, Math.round(f.ideal), unitSuffix)}`

  return (
    <li className={`rounded-2xl border p-3 ${f.illegal ? 'border-crisis/40 bg-crisis/5' : 'border-line bg-bg/50'}`}>
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className={`text-sm font-semibold ${f.illegal ? 'text-crisis' : ''}`}>{f.label}</div>
          <div className="text-[11px] text-muted">{f.hint}</div>
        </div>
        {!f.illegal ? (
          <span className="flex shrink-0 items-center gap-1 text-[10px] text-muted" title="Reação do outro lado">
            <span className={`h-2 w-2 rounded-full ${tone.cls}`} aria-hidden="true" />
            {tone.label}
          </span>
        ) : null}
      </div>
      <div className="mt-2 flex items-center gap-2">
        <button
          type="button"
          disabled={!open || f.value <= f.min}
          onClick={() => setValue(f.key, f.value - f.step)}
          aria-label={`Diminuir ${f.label}`}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-line text-zinc-300 hover:bg-card-hover disabled:opacity-30"
        >
          <Minus size={14} />
        </button>
        <div className="min-w-0 flex-1 text-center">
          <div className="font-display text-2xl leading-none tabular-nums">{formatFieldValue(f, f.value, unitSuffix)}</div>
          <input
            type="range"
            min={f.min}
            max={f.max}
            step={f.step}
            value={f.value}
            disabled={!open}
            onChange={(e) => setValue(f.key, Number(e.target.value))}
            aria-label={f.label}
            className={`mt-1 w-full ${f.illegal ? 'accent-red-500' : 'accent-amber-500'}`}
          />
        </div>
        <button
          type="button"
          disabled={!open || f.value >= f.max}
          onClick={() => setValue(f.key, f.value + f.step)}
          aria-label={`Aumentar ${f.label}`}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-line text-zinc-300 hover:bg-card-hover disabled:opacity-30"
        >
          <Plus size={14} />
        </button>
      </div>
      {demand ? <div className="mt-1 text-[11px] text-zinc-400">{demand}</div> : null}
    </li>
  )
}

const STATUS_BANNER = {
  accepted: { icon: Handshake, cls: 'border-money/50 bg-money/10 text-money', title: 'Negócio fechado!' },
  walked: { icon: Skull, cls: 'border-crisis/50 bg-crisis/10 text-crisis', title: 'Levantaram da mesa' },
  reported: { icon: Siren, cls: 'border-crisis/50 bg-crisis/10 text-crisis', title: 'Proposta denunciada' },
  cancelled: { icon: Skull, cls: 'border-line bg-bg text-muted', title: 'Negociação encerrada' },
} as const

/** Cabo de guerra: o nó vai para o seu lado quando a proposta agrada; a paciência treme quando cai. */
function TugOfWar({ climate, patience, maxPatience, counterpart }: { climate: number; patience: number; maxPatience: number; counterpart: string }) {
  const root = useRef<HTMLDivElement>(null)
  const prevPatience = useRef(patience)
  useGSAP(
    () => {
      gsap.to('.tug-knot', { left: `${100 - climate}%`, duration: 0.6, ease: 'elastic.out(1, 0.6)' })
      gsap.to('.tug-rope', { backgroundPositionX: `${climate * 2}px`, duration: 0.6, ease: 'power2.out' })
      if (patience < prevPatience.current && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        gsap.fromTo('.tug-patience', { x: -6 }, { x: 0, duration: 0.5, ease: 'elastic.out(1.2, 0.25)' })
      }
      prevPatience.current = patience
    },
    { dependencies: [climate, patience], scope: root },
  )
  const zone = climate >= 82 ? 'Fecha!' : climate >= 65 ? 'Quase' : 'Longe'
  return (
    <div ref={root} className="mt-2">
      <div className="flex justify-between text-[10px] font-semibold tracking-widest uppercase">
        <span className="text-gold">Você</span>
        <span className={climate >= 82 ? 'text-money' : climate >= 65 ? 'text-gold' : 'text-crisis'}>
          {zone} · {climate}%
        </span>
        <span className="max-w-[40%] truncate text-muted">{counterpart}</span>
      </div>
      <div className="relative mt-1 h-6" role="img" aria-label={`Cabo de guerra: proposta em ${climate}% do que o outro lado aceita`}>
        <div className="absolute top-0 bottom-0 left-0 w-[18%] rounded-l-full bg-money/15" />
        <div
          className="tug-rope absolute top-1/2 right-0 left-0 h-1.5 -translate-y-1/2 rounded-full"
          style={{ backgroundImage: 'repeating-linear-gradient(110deg,#a16207 0 6px,#facc15 6px 10px)' }}
        />
        <div className="tug-knot absolute top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-crisis shadow-[0_0_12px_rgb(239_68_68/0.7)]" style={{ left: '100%' }} />
      </div>
      <div className="tug-patience mt-1.5 flex items-center gap-2 text-[11px]">
        <span className="text-muted">Paciência</span>
        <div className="flex flex-1 gap-1" aria-label={`Paciência ${patience} de ${maxPatience}`}>
          {Array.from({ length: maxPatience }, (_, i) => (
            <span key={i} className={`h-2 flex-1 rounded-full transition-colors ${i < patience ? (patience <= 1 ? 'bg-crisis' : 'bg-vip') : 'bg-line'}`} />
          ))}
        </div>
      </div>
    </div>
  )
}

export function NegotiationModal() {
  const session = useNegotiationStore((s) => s.session)
  const submit = useNegotiationStore((s) => s.submit)
  const walkAway = useNegotiationStore((s) => s.walkAway)
  const close = useNegotiationStore((s) => s.close)
  const logRef = useRef<HTMLUListElement>(null)
  const [typingUntil, setTypingUntil] = useState(0)
  const lastCount = useRef(0)
  const msgCount = session?.messages.length ?? 0
  const lastFrom = session?.messages[msgCount - 1]?.from
  useEffect(() => {
    // Resposta nova do outro lado: mostra "digitando…" antes de revelar.
    if (msgCount > lastCount.current && lastCount.current > 0 && lastFrom === 'them') {
      setTypingUntil(Date.now() + 750)
      const id = window.setTimeout(() => setTypingUntil(0), 760)
      lastCount.current = msgCount
      return () => window.clearTimeout(id)
    }
    lastCount.current = msgCount
  }, [msgCount, lastFrom])
  const typing = typingUntil > 0

  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight })
  }, [session?.messages.length, typingUntil])

  if (!session) return null
  const open = session.status === 'open'
  const persona = PERSONALITIES[session.personality]
  const preview = evaluateOffer(session).score
  const climate = Math.round(Math.min(100, Math.max(0, preview * 85)))
  const legal = session.fields.filter((f) => !f.illegal)
  const illegal = session.fields.filter((f) => f.illegal)
  const banner = session.status !== 'open' ? STATUS_BANNER[session.status] : null

  return (
    <Modal open title={session.title} onClose={open ? walkAway : close}>
      <div className="p-5">
        <div className="pr-10">
          <div className="text-[11px] font-semibold tracking-widest text-gold uppercase">Mesa de negociação</div>
          <h2 className="font-display text-3xl leading-none tracking-wide">{session.title}</h2>
          <p className="text-xs text-muted">{session.subtitle}</p>
        </div>

        <div className="mt-3 rounded-2xl border border-line bg-bg/60 p-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-sm font-semibold">{session.counterpart}</span>
            <Pill accent="vip">{persona.label}</Pill>
          </div>
          <div className="text-[11px] text-muted">{session.counterpartRole}</div>
          <TugOfWar climate={climate} patience={session.patience} maxPatience={session.maxPatience} counterpart={session.counterpart} />
        </div>

        <ul ref={logRef} className="mt-3 max-h-36 space-y-1.5 overflow-y-auto pr-1" aria-live="polite">
          {(typing ? session.messages.slice(0, -1) : session.messages).map((m) => (
            <li
              key={m.id}
              className={`rounded-xl px-3 py-2 text-xs leading-snug ${
                m.from === 'you'
                  ? 'ml-6 bg-gold/10 text-amber-100'
                  : m.from === 'them'
                    ? 'mr-6 border border-line bg-card text-zinc-200'
                    : 'text-center text-crisis'
              }`}
            >
              {m.text}
            </li>
          ))}
          {typing ? (
            <li className="mr-6 inline-flex items-center gap-1 rounded-xl border border-line bg-card px-3 py-2 text-xs text-muted">
              {session.counterpart} está digitando<span className="animate-pulse">…</span>
            </li>
          ) : null}
        </ul>

        {banner ? (
          <div className={`mt-3 flex items-center gap-2 rounded-2xl border p-3 ${banner.cls}`}>
            <banner.icon size={18} aria-hidden="true" />
            <span className="font-semibold">{banner.title}</span>
          </div>
        ) : null}

        <ul className="mt-3 space-y-2">
          {legal.map((f) => (
            <FieldRow key={f.key} f={f} suffix={session.moneySuffix} open={open} />
          ))}
        </ul>

        {illegal.length ? (
          <>
            <h3 className="mt-4 text-[11px] font-semibold tracking-widest text-crisis uppercase">Por baixo da mesa</h3>
            <ul className="mt-2 space-y-2">
              {illegal.map((f) => (
                <FieldRow key={f.key} f={f} suffix={session.moneySuffix} open={open} />
              ))}
            </ul>
          </>
        ) : null}

        <div className="sticky bottom-0 -mx-5 mt-4 border-t border-line bg-card/95 px-5 pt-3 pb-1 backdrop-blur">
          {open ? (
            <div className="grid grid-cols-[1fr_auto] gap-2">
              <ActionButton accent="gold" onClick={submit}>
                Fazer proposta (rodada {session.round + 1})
              </ActionButton>
              <ActionButton variant="ghost" onClick={walkAway}>
                Levantar
              </ActionButton>
            </div>
          ) : (
            <ActionButton accent={session.status === 'accepted' ? 'money' : 'crisis'} className="w-full" onClick={close}>
              {session.status === 'accepted' ? 'Assinar e fechar' : 'Fechar'}
            </ActionButton>
          )}
        </div>
      </div>
    </Modal>
  )
}
