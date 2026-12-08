import { Smartphone } from 'lucide-react'
import { useEffect, useState } from 'react'
import { unreadFor, usePhoneStore } from '../../stores/phoneStore'
import type { PhoneMode } from '../../types/phone'

/** Botão do celular no canto inferior direito: vibra e mostra o contador quando chega algo. */
export function PhoneLauncher({ mode }: { mode: PhoneMode }) {
  const open = usePhoneStore((s) => s.open)
  const toggle = usePhoneStore((s) => s.toggle)
  const ring = usePhoneStore((s) => s.ring)
  const unread = usePhoneStore((s) => unreadFor(s.threads, mode))
  const [buzz, setBuzz] = useState(false)

  useEffect(() => {
    if (ring === 0) return
    setBuzz(true)
    const t = window.setTimeout(() => setBuzz(false), 1500)
    return () => window.clearTimeout(t)
  }, [ring])

  if (open) return null
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={unread > 0 ? `Abrir o celular: ${unread} notificações` : 'Abrir o celular (atalho C)'}
      title="Bastidores Phone (C)"
      className={`fixed right-3 bottom-[calc(5.25rem+env(safe-area-inset-bottom))] z-[55] flex h-14 w-14 items-center justify-center rounded-2xl border border-white/10 bg-gradient-to-br from-zinc-800 to-zinc-950 text-white shadow-[0_10px_30px_-6px_rgb(0_0_0/0.9),0_0_0_1px_rgb(16_185_129/0.25)] transition hover:scale-105 hover:border-money/50 focus-visible:ring-2 focus-visible:ring-money focus-visible:outline-none lg:right-6 lg:bottom-6 ${buzz ? 'animate-phone-buzz' : ''}`}
    >
      <Smartphone size={26} aria-hidden="true" className={unread > 0 ? 'text-money' : 'text-zinc-200'} />
      {unread > 0 ? (
        <span className="absolute -top-1.5 -right-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-crisis px-1 font-mono text-[11px] font-bold text-white ring-2 ring-bg">
          {unread > 9 ? '9+' : unread}
        </span>
      ) : null}
      <span className="pointer-events-none absolute inset-x-3 bottom-1.5 h-0.5 rounded-full bg-white/20" aria-hidden="true" />
    </button>
  )
}
