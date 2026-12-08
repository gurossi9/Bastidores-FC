import { PhoneCall } from 'lucide-react'
import { useEffect, useState } from 'react'
import { contactsFor } from '../../../data/phone/contacts'
import { callContact, contactPrice } from '../../../lib/phoneEngine'
import { formatCompactMoney } from '../../../lib/format'
import { usePhoneStore } from '../../../stores/phoneStore'
import type { PhoneMode } from '../../../types/phone'
import { useModeSnapshot } from '../usePhoneData'

/** App 4: Contatos (ligações rápidas). */
export function ContatosApp({ mode }: { mode: PhoneMode }) {
  const cooldowns = usePhoneStore((s) => s.cooldowns)
  const snap = useModeSnapshot(mode)
  const [now, setNow] = useState(Date.now())
  const [result, setResult] = useState<{ id: string; ok: boolean; message: string } | null>(null)
  useEffect(() => {
    const t = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(t)
  }, [])

  return (
    <ul className="h-full space-y-2 overflow-y-auto p-3" aria-label="Contatos estratégicos">
      {contactsFor(mode).map((c) => {
        const wait = Math.max(0, Math.ceil(((cooldowns[c.id] ?? 0) - now) / 1000))
        const price = contactPrice(c)
        const gain = c.id === 'ag-parceiro'
        const balance = c.pays === 'cleanCash' || c.pays === 'vault' || c.pays === 'cash' ? snap.main : snap.alt
        const broke = !gain && price > balance
        return (
          <li key={c.id} className="rounded-2xl border border-white/10 bg-white/5 p-3">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-display text-sm text-black" style={{ backgroundColor: c.color }} aria-hidden="true">
                {c.initials}
              </span>
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-semibold text-white">{c.name}</div>
                <div className="truncate text-[11px] text-zinc-400">{c.role}</div>
              </div>
              <button
                type="button"
                disabled={wait > 0 || broke}
                onClick={() => setResult({ id: c.id, ...callContact(c.id) })}
                aria-label={`${c.action}: ${c.name}`}
                className="flex shrink-0 items-center gap-1.5 rounded-full bg-money px-3 py-1.5 text-xs font-semibold text-black transition hover:bg-emerald-400 focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none disabled:cursor-not-allowed disabled:bg-white/10 disabled:text-zinc-500"
              >
                <PhoneCall size={13} aria-hidden="true" />
                {wait > 0 ? `${wait}s` : 'Ligar'}
              </button>
            </div>
            <p className="mt-2 text-[11px] leading-snug text-zinc-300">{c.pitch}</p>
            <p className="mt-1 font-mono text-[10px] text-gold">
              {gain ? 'Rende Caixa 2' : price > 0 ? `Custa ${formatCompactMoney(price)}` : 'Sem custo'}
              {broke ? ' · sem saldo' : ''}
            </p>
            {result?.id === c.id ? (
              <p role="status" className={`mt-1.5 rounded-lg px-2 py-1 text-[11px] ${result.ok ? 'bg-money/10 text-money' : 'bg-crisis/10 text-crisis'}`}>
                {result.message}
              </p>
            ) : null}
          </li>
        )
      })}
    </ul>
  )
}
