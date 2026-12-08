import { ArrowDownLeft, ArrowUpRight, Eye, EyeOff } from 'lucide-react'
import { useMemo, useState } from 'react'
import { bankShortcuts, runBankShortcut } from '../../../lib/phoneEngine'
import { formatCompactMoney, formatMoney } from '../../../lib/format'
import { useAgentStore } from '../../../stores/agentStore'
import { usePhoneStore } from '../../../stores/phoneStore'
import { usePresidentStore } from '../../../stores/presidentStore'
import type { PhoneLedgerEntry, PhoneMode } from '../../../types/phone'
import { clock, useModeSnapshot } from '../usePhoneData'

/** App 2: Bank (saldo, extrato e atalhos). */
export function BankApp({ mode }: { mode: PhoneMode }) {
  const snap = useModeSnapshot(mode)
  const ledger = usePhoneStore((s) => s.ledger)
  const finances = usePresidentStore((s) => s.finances)
  const suspended = useAgentStore((s) => s.suspendedUntil)
  const debt = usePresidentStore((s) => s.debt)
  const [hidden, setHidden] = useState(false)
  const [result, setResult] = useState<{ ok: boolean; message: string } | null>(null)

  const rows = useMemo(() => {
    const own: PhoneLedgerEntry[] = ledger.filter((l) => l.mode === mode)
    if (mode !== 'president') return own.slice(0, 12)
    const rounds: PhoneLedgerEntry[] = finances.slice(-4).map((f) => ({
      id: `round-${f.round}`,
      at: 0,
      mode,
      label: `Rodada ${f.round}: bilheteria, TV e folha`,
      amount: f.net,
      alt: false,
    }))
    return [...own.slice(0, 8), ...rounds.reverse()]
  }, [ledger, finances, mode])

  const shortcuts = useMemo(() => bankShortcuts(mode), [mode, snap.main, snap.alt, suspended, debt])
  const money = (v: number) => (hidden ? 'R$ ••••' : formatMoney(v))

  return (
    <div className="h-full overflow-y-auto pb-3">
      <div className="m-3 rounded-2xl border border-white/10 bg-gradient-to-br from-emerald-950 via-zinc-900 to-zinc-950 p-4 shadow-lg">
        <div className="flex items-center justify-between text-[10px] tracking-widest text-zinc-400 uppercase">
          <span>{snap.mainLabel}</span>
          <button type="button" onClick={() => setHidden((v) => !v)} aria-label={hidden ? 'Mostrar saldo' : 'Ocultar saldo'} className="text-zinc-400 hover:text-white">
            {hidden ? <EyeOff size={14} aria-hidden="true" /> : <Eye size={14} aria-hidden="true" />}
          </button>
        </div>
        <div className={`mt-1 font-mono text-2xl font-bold tabular-nums ${snap.main < 0 ? 'text-crisis' : 'text-money'}`}>{money(snap.main)}</div>
        <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-2 text-xs">
          <span className="text-zinc-400">{snap.altLabel}</span>
          <span className="font-mono font-semibold text-gold tabular-nums">{money(snap.alt)}</span>
        </div>
      </div>

      <section className="px-3" aria-label="Atalhos rápidos">
        <h3 className="mb-1.5 text-[10px] tracking-widest text-zinc-500 uppercase">Atalhos rápidos</h3>
        <div className="space-y-1.5">
          {shortcuts.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setResult(runBankShortcut(s.id))}
              className="w-full rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-left transition hover:border-money/40 hover:bg-money/10 focus-visible:ring-2 focus-visible:ring-money focus-visible:outline-none"
            >
              <span className="flex items-center justify-between gap-2 text-[13px] font-semibold text-white">
                {s.label}
                {s.cost ? <span className="font-mono text-[10px] text-gold">{formatCompactMoney(s.cost)}</span> : null}
              </span>
              <span className="block text-[11px] text-zinc-400">{s.detail}</span>
            </button>
          ))}
        </div>
        {result ? (
          <p role="status" className={`mt-2 rounded-lg px-2.5 py-1.5 text-[11px] ${result.ok ? 'bg-money/10 text-money' : 'bg-crisis/10 text-crisis'}`}>
            {result.message}
          </p>
        ) : null}
      </section>

      <section className="mt-4 px-3" aria-label="Extrato">
        <h3 className="mb-1.5 text-[10px] tracking-widest text-zinc-500 uppercase">Extrato recente</h3>
        {rows.length === 0 ? (
          <p className="rounded-lg bg-white/5 px-3 py-4 text-center text-xs text-zinc-500">Sem movimentações ainda.</p>
        ) : (
          <ul className="divide-y divide-white/5 rounded-xl bg-white/5">
            {rows.map((r) => (
              <li key={r.id} className="flex items-center gap-2.5 px-3 py-2">
                <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${r.amount >= 0 ? 'bg-money/15 text-money' : 'bg-crisis/15 text-crisis'}`}>
                  {r.amount >= 0 ? <ArrowDownLeft size={14} aria-hidden="true" /> : <ArrowUpRight size={14} aria-hidden="true" />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-xs text-zinc-100">{r.label}</span>
                  <span className="block text-[10px] text-zinc-500">
                    {r.at ? clock(r.at) : 'Fechamento'} · {r.alt ? snap.altLabel : snap.mainLabel}
                  </span>
                </span>
                <span className={`font-mono text-xs font-semibold tabular-nums ${r.amount >= 0 ? 'text-money' : 'text-crisis'}`}>
                  {r.amount >= 0 ? '+' : '−'}
                  {hidden ? '••••' : formatCompactMoney(Math.abs(r.amount))}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
