import { BatteryFull, BatteryLow, BatteryMedium, Contact, Landmark, MessageCircle, Newspaper, Radar, X, type LucideIcon } from 'lucide-react'
import { useEffect, useState } from 'react'
import { unreadFor, usePhoneStore } from '../../stores/phoneStore'
import type { PhoneAppId, PhoneMode } from '../../types/phone'
import { BankApp } from './apps/BankApp'
import { ContatosApp } from './apps/ContatosApp'
import { PlantaoApp } from './apps/PlantaoApp'
import { ResumoApp } from './apps/ResumoApp'
import { ZapApp } from './apps/ZapApp'
import { clock, MODE_LABEL, useModeSnapshot } from './usePhoneData'

const APPS: { id: PhoneAppId; label: string; icon: LucideIcon }[] = [
  { id: 'resumo', label: 'Radar', icon: Radar },
  { id: 'zap', label: 'Zap da Bola', icon: MessageCircle },
  { id: 'bank', label: 'Bank', icon: Landmark },
  { id: 'plantao', label: 'Plantão', icon: Newspaper },
  { id: 'contatos', label: 'Contatos', icon: Contact },
]

function StatusBar({ mode }: { mode: PhoneMode }) {
  const snap = useModeSnapshot(mode)
  const [now, setNow] = useState(Date.now())
  useEffect(() => {
    const t = window.setInterval(() => setNow(Date.now()), 15_000)
    return () => window.clearInterval(t)
  }, [])
  const Battery = snap.energyPct > 60 ? BatteryFull : snap.energyPct > 25 ? BatteryMedium : BatteryLow
  const bars = snap.heat >= 80 ? 1 : snap.heat >= 55 ? 2 : snap.heat >= 30 ? 3 : 4
  return (
    <div className="relative flex h-9 items-center justify-between px-6 pt-1 text-[11px] font-semibold text-white">
      <span className="font-mono tabular-nums">{clock(now)}</span>
      <span className="absolute top-2 left-1/2 flex h-5 w-24 -translate-x-1/2 items-center justify-end gap-1 rounded-full bg-black px-2" aria-hidden="true">
        <span className="h-1.5 w-1.5 rounded-full bg-zinc-700" />
        <span className="h-2 w-2 rounded-full bg-zinc-800 ring-1 ring-zinc-700" />
      </span>
      <span className="flex items-center gap-1.5">
        <span className="flex items-end gap-px" role="img" aria-label={`Sinal de rede: ${bars} de 4 barras`}>
          {[1, 2, 3, 4].map((i) => (
            <span key={i} className={`w-[3px] rounded-sm ${i <= bars ? 'bg-white' : 'bg-white/25'}`} style={{ height: 3 + i * 2 }} />
          ))}
        </span>
        <span className="font-mono text-[10px] text-zinc-300">5G</span>
        <span className="flex items-center gap-0.5" role="img" aria-label={`Bateria: ${snap.energyPct}%`}>
          <Battery size={18} className={snap.energyPct <= 25 ? 'text-crisis' : 'text-white'} aria-hidden="true" />
          <span className="font-mono text-[10px]">{snap.energyPct}%</span>
        </span>
      </span>
    </div>
  )
}

/** A moldura do smartphone, com os cinco apps do modo ativo. */
export function BastidoresPhone({ mode }: { mode: PhoneMode }) {
  const app = usePhoneStore((s) => s.app)
  const setApp = usePhoneStore((s) => s.setApp)
  const setOpen = usePhoneStore((s) => s.setOpen)
  const unread = usePhoneStore((s) => unreadFor(s.threads, mode))

  return (
    <div
      role="dialog"
      data-tutorial="phone"
      aria-label="Bastidores Phone"
      className="animate-phone-in fixed right-2 bottom-2 z-[55] flex w-[min(360px,calc(100vw-1rem))] flex-col overflow-hidden rounded-[2.4rem] border-[7px] border-zinc-800 bg-black shadow-[0_30px_80px_-10px_rgb(0_0_0/0.95),0_0_0_1px_rgb(255_255_255/0.08),0_0_40px_-10px_rgb(16_185_129/0.4)] lg:right-6 lg:bottom-6"
      style={{ height: 'min(660px, calc(100dvh - 1rem))' }}
    >
      <div className="relative bg-gradient-to-b from-zinc-900 to-black">
        <StatusBar mode={mode} />
        <div className="flex items-center justify-between px-5 pb-2">
          <div className="min-w-0">
            <div className="font-display text-base leading-none tracking-wide text-white">{APPS.find((a) => a.id === app)?.label}</div>
            <div className="text-[10px] text-zinc-500">Modo {MODE_LABEL[mode]}</div>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Guardar o celular"
            className="flex h-7 w-7 items-center justify-center rounded-full bg-white/10 text-zinc-300 transition hover:bg-white/20 hover:text-white focus-visible:ring-2 focus-visible:ring-white focus-visible:outline-none"
          >
            <X size={15} aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-hidden bg-[#0b0d12]">
        {app === 'resumo' ? <ResumoApp mode={mode} /> : null}
        {app === 'zap' ? <ZapApp mode={mode} /> : null}
        {app === 'bank' ? <BankApp mode={mode} /> : null}
        {app === 'plantao' ? <PlantaoApp mode={mode} /> : null}
        {app === 'contatos' ? <ContatosApp mode={mode} /> : null}
      </div>

      <nav aria-label="Aplicativos" className="grid grid-cols-5 border-t border-white/10 bg-zinc-950/95 px-1 pt-1.5 pb-3">
        {APPS.map(({ id, label, icon: Icon }) => {
          const active = app === id
          return (
            <button
              key={id}
              type="button"
              onClick={() => setApp(id)}
              aria-label={label}
              aria-current={active ? 'page' : undefined}
              className={`relative flex flex-col items-center gap-0.5 rounded-xl py-1.5 text-[9px] transition focus-visible:ring-2 focus-visible:ring-money focus-visible:outline-none ${active ? 'text-money' : 'text-zinc-500 hover:text-zinc-200'}`}
            >
              <span className={`flex h-8 w-8 items-center justify-center rounded-xl ${active ? 'bg-money/15' : ''}`}>
                <Icon size={19} aria-hidden="true" />
              </span>
              <span className="max-w-full truncate">{label.split(' ')[0]}</span>
              {id === 'zap' && unread > 0 ? (
                <span className="absolute top-0.5 right-2.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-crisis px-1 font-mono text-[9px] font-bold text-white">
                  {unread > 9 ? '9+' : unread}
                </span>
              ) : null}
            </button>
          )
        })}
      </nav>
      <span className="pointer-events-none absolute bottom-1 left-1/2 h-1 w-24 -translate-x-1/2 rounded-full bg-white/30" aria-hidden="true" />
    </div>
  )
}
