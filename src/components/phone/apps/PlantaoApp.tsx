import { Heart, Megaphone } from 'lucide-react'
import { useMemo, useState } from 'react'
import { canAfford, plantNews, plantOptions, subjectsFor, type PlantKind } from '../../../lib/phoneEngine'
import { formatCompactMoney } from '../../../lib/format'
import { timeAgo } from '../../../lib/format'
import { useAgentStore } from '../../../stores/agentStore'
import { usePhoneStore } from '../../../stores/phoneStore'
import { usePresidentStore } from '../../../stores/presidentStore'
import type { PhoneMode, PhoneTone } from '../../../types/phone'
import { useModeSnapshot } from '../usePhoneData'

const TONE: Record<PhoneTone, string> = {
  good: 'text-money',
  bad: 'text-crisis',
  neutral: 'text-zinc-400',
  scandal: 'text-gold',
}

/** App 3: Plantão (feed de notícias e "Plantar Notícia"). */
export function PlantaoApp({ mode }: { mode: PhoneMode }) {
  const feed = usePhoneStore((s) => s.feed)
  const likeFeed = usePhoneStore((s) => s.likeFeed)
  const cooldown = usePhoneStore((s) => s.cooldowns[`plant-${mode}`] ?? 0)
  const snap = useModeSnapshot(mode)
  const roster = useAgentStore((s) => s.roster)
  const squad = usePresidentStore((s) => s.squad)
  const [planting, setPlanting] = useState(false)
  const [kind, setKind] = useState<PlantKind>('praise-boss')
  const [subjectId, setSubjectId] = useState('')
  const [result, setResult] = useState<{ ok: boolean; message: string } | null>(null)

  const items = useMemo(() => feed.filter((f) => f.mode === mode), [feed, mode])
  const options = useMemo(() => plantOptions(mode), [mode, snap.main, snap.alt])
  const players = useMemo(() => subjectsFor(mode).filter((s) => !s.real), [mode, roster, squad])
  const current = options.find((o) => o.kind === kind) ?? options[0]
  const now = Date.now()
  const waiting = cooldown > now

  const publish = () => {
    if (!current) return
    setResult(plantNews(current.kind, current.needsPlayer ? subjectId || players[0]?.id : undefined))
  }
  const affordable = (): boolean => {
    if (!current) return false
    const pay =
      mode === 'player' || mode === 'fans'
        ? { cash: -current.cost }
        : mode === 'agent' ? (current.kind === 'rival-crisis' ? { dirtyCash: -current.cost } : { cleanCash: -current.cost }) : current.kind === 'praise-boss' || current.kind === 'rival-crisis' ? { personal: -current.cost } : { vault: -current.cost }
    return canAfford(mode, pay)
  }

  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-white/5 p-2.5">
        <button
          type="button"
          onClick={() => setPlanting((v) => !v)}
          aria-expanded={planting}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-gold px-3 py-2 text-sm font-semibold text-black transition hover:bg-amber-400 focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none"
        >
          <Megaphone size={16} aria-hidden="true" /> Plantar notícia
        </button>
        {planting && current ? (
          <div className="mt-2 space-y-2 rounded-xl border border-gold/30 bg-gold/5 p-2.5">
            <div className="grid grid-cols-1 gap-1">
              {options.map((o) => (
                <label
                  key={o.kind}
                  className={`flex cursor-pointer items-start gap-2 rounded-lg border px-2 py-1.5 text-xs ${kind === o.kind ? 'border-gold/60 bg-gold/10 text-white' : 'border-white/10 text-zinc-300'}`}
                >
                  <input type="radio" name="plant" checked={kind === o.kind} onChange={() => setKind(o.kind)} className="mt-0.5 accent-amber-500" />
                  <span>
                    <span className="font-semibold">{o.label}</span> <span className="font-mono text-gold">{formatCompactMoney(o.cost)}</span>
                    <span className="block text-[10px] text-zinc-400">{o.detail}</span>
                  </span>
                </label>
              ))}
            </div>
            {current.needsPlayer ? (
              players.length > 0 ? (
                <select
                  aria-label="Atleta que vai receber o elogio"
                  value={subjectId || players[0]?.id}
                  onChange={(e) => setSubjectId(e.target.value)}
                  className="w-full rounded-lg border border-white/10 bg-zinc-900 px-2 py-1.5 text-xs text-white"
                >
                  {players.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.nickname} · {p.position}
                    </option>
                  ))}
                </select>
              ) : (
                <p className="text-[11px] text-zinc-400">Você não tem atleta elegível para o elogio comprado.</p>
              )
            ) : null}
            <button
              type="button"
              onClick={publish}
              disabled={waiting || !affordable() || (current.needsPlayer && players.length === 0)}
              className="w-full rounded-lg bg-white/10 py-1.5 text-xs font-semibold text-white transition hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {waiting ? 'O setorista está ocupado…' : affordable() ? 'Pagar e publicar' : 'Saldo insuficiente'}
            </button>
            {result ? (
              <p role="status" className={`text-[11px] ${result.ok ? 'text-money' : 'text-crisis'}`}>
                {result.message}
              </p>
            ) : null}
          </div>
        ) : null}
      </div>

      <ul className="flex-1 divide-y divide-white/5 overflow-y-auto" aria-label="Feed do Plantão">
        {items.length === 0 ? (
          <li className="px-6 py-10 text-center text-xs text-zinc-500">O feed ainda está quieto. Rumores e reações da torcida aparecem aqui.</li>
        ) : (
          items.map((f) => (
            <li key={f.id} className="px-3 py-2.5">
              <div className="flex items-center gap-1.5 text-[11px]">
                <span className="font-semibold text-white">{f.author}</span>
                <span className="truncate text-zinc-500">{f.handle}</span>
                <span className="ml-auto shrink-0 font-mono text-[10px] text-zinc-600">{timeAgo(f.at, now)}</span>
              </div>
              <p className={`mt-0.5 text-[13px] leading-snug ${f.kind === 'plantada' ? 'text-amber-100' : 'text-zinc-200'}`}>{f.text}</p>
              <div className="mt-1 flex items-center gap-3 text-[10px]">
                <span className={`rounded-full bg-white/5 px-1.5 py-px uppercase ${TONE[f.tone]}`}>
                  {f.kind === 'rumor' ? 'Rumor' : f.kind === 'torcida' ? 'Torcida' : f.kind === 'plantada' ? 'Patrocinado' : 'Oficial'}
                </span>
                <button type="button" onClick={() => likeFeed(f.id)} aria-label={`Curtir (${f.likes})`} className="flex items-center gap-1 text-zinc-500 hover:text-crisis">
                  <Heart size={12} aria-hidden="true" /> <span className="font-mono">{f.likes}</span>
                </button>
              </div>
            </li>
          ))
        )}
      </ul>
    </div>
  )
}
