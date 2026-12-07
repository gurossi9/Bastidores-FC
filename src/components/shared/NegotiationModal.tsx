import { Handshake, Minus, Plus, Siren, Skull } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { PERSONALITIES } from '../../lib/football'
import { evaluateOffer, fieldSatisfaction, formatFieldValue, type NegotiationField } from '../../lib/negotiation'
import { useNegotiationStore } from '../../stores/negotiationStore'
import { Modal } from './Modal'
import { ActionButton, MiniBar, Pill } from './ui'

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

export function NegotiationModal() {
  const session = useNegotiationStore((s) => s.session)
  const submit = useNegotiationStore((s) => s.submit)
  const walkAway = useNegotiationStore((s) => s.walkAway)
  const close = useNegotiationStore((s) => s.close)
  const logRef = useRef<HTMLUListElement>(null)

  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight })
  }, [session?.messages.length])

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
          <div className="mt-2 grid grid-cols-2 gap-3 text-[11px]">
            <div>
              <div className="flex justify-between text-muted">
                <span>Clima da proposta</span>
                <span className="tabular-nums">{climate}%</span>
              </div>
              <MiniBar value={climate} accent={climate >= 82 ? 'money' : climate >= 65 ? 'gold' : 'crisis'} />
            </div>
            <div>
              <div className="text-muted">Paciência</div>
              <div className="mt-0.5 flex gap-1" aria-label={`Paciência ${session.patience} de ${session.maxPatience}`}>
                {Array.from({ length: session.maxPatience }, (_, i) => (
                  <span key={i} className={`h-2 flex-1 rounded-full ${i < session.patience ? 'bg-vip' : 'bg-line'}`} />
                ))}
              </div>
            </div>
          </div>
        </div>

        <ul ref={logRef} className="mt-3 max-h-36 space-y-1.5 overflow-y-auto pr-1" aria-live="polite">
          {session.messages.map((m) => (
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
