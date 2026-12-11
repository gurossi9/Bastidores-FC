import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { Gavel, Vote } from 'lucide-react'
import { useRef, useState } from 'react'
import {
  buildCouncil,
  COUNCIL_AGENDAS,
  COUNCIL_COOLDOWN_KEY,
  FACTION_LABEL,
  LOBBY,
  lobbyShift,
  type CouncilAgenda,
  type Councillor,
  type LobbyKind,
} from '../../data/president/council'
import { DIVISION_SCALE } from '../../data/president/divisions'
import { formatCompactMoney } from '../../lib/format'
import { shakeScreen } from '../../lib/screenFx'
import { usePresidentStore } from '../../stores/presidentStore'
import { notify } from '../../stores/toastStore'
import { ActionButton, Section } from '../shared/ui'

gsap.registerPlugin(useGSAP)

const FACTION_TONE = { situacao: 'text-money', oposicao: 'text-crisis', independente: 'text-gold' } as const

/** Sessão do Conselho: escolha a pauta, convença conselheiro por conselheiro e chame a votação. */
export function CouncilSession() {
  const approval = usePresidentStore((s) => s.resources.approval)
  const energy = usePresidentStore((s) => s.resources.politicalEnergy)
  const division = usePresidentStore((s) => s.division)
  const readyAt = usePresidentStore((s) => s.politicsCooldowns[COUNCIL_COOLDOWN_KEY] ?? 0)
  const totalRounds = usePresidentStore((s) => s.totalRounds)
  const [agenda, setAgenda] = useState<CouncilAgenda | null>(null)
  const [council, setCouncil] = useState<Councillor[]>([])
  const [selected, setSelected] = useState<string | null>(null)
  const [voting, setVoting] = useState<{ shown: number; done: boolean } | null>(null)
  const root = useRef<HTMLDivElement>(null)

  const wait = readyAt - totalRounds
  const yes = council.filter((c) => c.lean > 0).length
  const sel = council.find((c) => c.id === selected)

  useGSAP(
    () => {
      if (!voting || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
      gsap.fromTo(`.seat-${voting.shown - 1}`, { scale: 1.5 }, { scale: 1, duration: 0.35, ease: 'back.out(3)' })
    },
    { dependencies: [voting?.shown], scope: root },
  )

  const open = (a: CouncilAgenda) => {
    setAgenda(a)
    setCouncil(buildCouncil(approval, a.difficulty))
    setSelected(null)
    setVoting(null)
  }

  const lobby = (kind: LobbyKind) => {
    if (!sel) return
    if (kind === 'cargo' && sel.bought) return notify({ ok: false, message: `${sel.name} já recebeu um agrado.` })
    if (kind === 'conversa' && sel.talked) return notify({ ok: false, message: `${sel.name} já ouviu seu discurso hoje.` })
    const r = usePresidentStore.getState().councilLobby(kind)
    if (!r.ok) return notify(r)
    const shift = Math.round(lobbyShift(kind, sel))
    setCouncil((cs) =>
      cs.map((c) =>
        c.id === sel.id
          ? { ...c, lean: Math.max(-100, Math.min(100, c.lean + shift)), bought: c.bought || kind === 'cargo', talked: c.talked || kind === 'conversa' }
          : c,
      ),
    )
    notify({ ok: shift > 0, message: shift > 0 ? `${sel.name} balançou (+${shift}).` : `${sel.name} ficou ofendido (${shift}).` })
  }

  const callVote = () => {
    if (!agenda) return
    setSelected(null)
    setVoting({ shown: 0, done: false })
    // Voto a voto no painel, como numa sessão de verdade.
    council.forEach((_, i) => window.setTimeout(() => setVoting({ shown: i + 1, done: false }), 260 * (i + 1)))
    window.setTimeout(() => {
      const r = usePresidentStore.getState().councilVote(agenda.id, yes, council.length)
      notify(r, 'Conselho Deliberativo')
      if (!r.ok) shakeScreen(0.7)
      setVoting({ shown: council.length, done: true })
    }, 260 * (council.length + 1))
  }

  return (
    <Section title="Sessão do Conselho" icon={<Gavel size={14} className="text-gold" aria-hidden="true" />}>
      <div ref={root}>
        {!agenda ? (
          <>
            <p className="mb-2 text-xs text-muted">
              {wait > 0 ? `O conselho só se reúne de novo em ${wait} rodada(s).` : 'Coloque uma pauta em votação. Antes, convença os conselheiros um a um.'}
            </p>
            <ul className="grid gap-2 sm:grid-cols-3">
              {COUNCIL_AGENDAS.map((a) => (
                <li key={a.id} className="flex flex-col rounded-2xl border border-line bg-bg/40 p-3">
                  <span className="text-sm font-semibold">{a.title}</span>
                  <span className="mt-1 flex-1 text-[11px] text-muted">{a.description}</span>
                  {a.pass.vault ? <span className="mt-1 text-[11px] text-money">+{formatCompactMoney(a.pass.vault * DIVISION_SCALE[division])} no cofre</span> : null}
                  <ActionButton size="sm" accent="gold" className="mt-2" disabled={wait > 0} onClick={() => open(a)}>
                    Pautar
                  </ActionButton>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-sm font-semibold">{agenda.title}</div>
                <div className="text-[11px] text-muted">
                  Placar previsto: <b className={yes > council.length / 2 ? 'text-money' : 'text-crisis'}>{yes} sim</b> × {council.length - yes} não · precisa de{' '}
                  {Math.floor(council.length / 2) + 1}
                </div>
              </div>
              <span className="text-[11px] text-vip">Energia {Math.round(energy)}</span>
            </div>
            <ul className="mt-3 grid grid-cols-5 gap-1.5" aria-label="Plenário">
              {council.map((c, i) => {
                const revealed = voting && i < voting.shown
                const tone = revealed ? (c.lean > 0 ? 'border-money bg-money/25' : 'border-crisis bg-crisis/25') : selected === c.id ? 'border-gold bg-gold/15' : 'border-line bg-black/30'
                return (
                  <li key={c.id}>
                    <button
                      type="button"
                      disabled={voting !== null}
                      onClick={() => setSelected(c.id)}
                      aria-pressed={selected === c.id}
                      aria-label={`${c.name}, ${FACTION_LABEL[c.faction]}, ${c.lean > 0 ? 'tende a votar sim' : 'tende a votar não'}`}
                      className={`seat-${i} flex min-h-14 w-full flex-col items-center justify-center rounded-xl border px-1 py-1.5 text-center transition ${tone}`}
                    >
                      <span className={`text-[9px] font-semibold uppercase ${FACTION_TONE[c.faction]}`}>{FACTION_LABEL[c.faction].slice(0, 5)}</span>
                      <span className="w-full truncate text-[10px]">{c.name.split(' ').slice(-1)[0]}</span>
                      {revealed ? (
                        <span className="text-[10px] font-bold">{c.lean > 0 ? 'SIM' : 'NÃO'}</span>
                      ) : (
                        <span className="mt-0.5 h-1 w-full overflow-hidden rounded-full bg-white/10">
                          <span className={`block h-full ${c.lean > 0 ? 'bg-money' : 'bg-crisis'}`} style={{ width: `${Math.abs(c.lean)}%` }} />
                        </span>
                      )}
                    </button>
                  </li>
                )
              })}
            </ul>
            {sel && !voting ? (
              <div className="mt-3 rounded-2xl border border-gold/40 bg-gold/5 p-3">
                <div className="text-xs">
                  <b>{sel.name}</b> · <span className={FACTION_TONE[sel.faction]}>{FACTION_LABEL[sel.faction]}</span> ·{' '}
                  {sel.lean > 30 ? 'fechado com você' : sel.lean > 0 ? 'inclinado a votar sim' : sel.lean > -30 ? 'em cima do muro, pendendo ao não' : 'contra'}
                </div>
                <div className="mt-2 grid grid-cols-3 gap-1.5">
                  {(Object.keys(LOBBY) as LobbyKind[]).map((k) => (
                    <button
                      key={k}
                      type="button"
                      onClick={() => lobby(k)}
                      disabled={(k === 'cargo' && sel.bought) || (k === 'conversa' && sel.talked)}
                      className="min-h-11 rounded-xl border border-line bg-black/40 px-2 py-1 text-left text-xs hover:border-gold/60 disabled:opacity-40"
                    >
                      <span className="block font-semibold">{LOBBY[k].label}</span>
                      <span className="block text-[10px] text-muted">{LOBBY[k].hint}</span>
                    </button>
                  ))}
                </div>
              </div>
            ) : null}
            <div className="mt-3 flex gap-2">
              {voting?.done ? (
                <ActionButton size="sm" variant="ghost" onClick={() => setAgenda(null)}>
                  Encerrar sessão
                </ActionButton>
              ) : (
                <>
                  <ActionButton size="sm" accent="gold" disabled={voting !== null} onClick={callVote}>
                    <Vote size={12} aria-hidden="true" /> Chamar a votação
                  </ActionButton>
                  <ActionButton size="sm" variant="ghost" disabled={voting !== null} onClick={() => setAgenda(null)}>
                    Retirar de pauta
                  </ActionButton>
                </>
              )}
            </div>
          </>
        )}
      </div>
    </Section>
  )
}
