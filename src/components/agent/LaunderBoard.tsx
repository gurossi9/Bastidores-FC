import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { Banknote, Briefcase, Building2 } from 'lucide-react'
import { useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import { getBusiness } from '../../data/agent/businesses'
import { MANUAL_LAUNDER_FEE } from '../../lib/agentEngine'
import { formatCompactMoney } from '../../lib/format'
import { useNow } from '../../hooks/useGameClock'
import { shakeScreen } from '../../lib/screenFx'
import { useAgentStore } from '../../stores/agentStore'
import { notify } from '../../stores/toastStore'

gsap.registerPlugin(useGSAP)

interface Target {
  id: string
  name: string
  fee: number
  capacity: number
}

/** Mesa da lavagem: arraste o maço de Caixa 2 até uma empresa de fachada ou para a mala do doleiro. */
export function LaunderBoard() {
  const dirty = useAgentStore((s) => s.resources.dirtyCash)
  const businesses = useAgentStore((s) => s.businesses)
  const loads = useAgentStore((s) => s.launderLoads)
  const suspended = useAgentStore((s) => s.suspendedUntil !== null)
  const now = useNow()
  const root = useRef<HTMLDivElement>(null)
  const [drag, setDrag] = useState<{ x: number; y: number } | null>(null)
  const [hover, setHover] = useState<string | null>(null)

  const targets: Target[] = [
    { id: 'mala', name: 'Mala do doleiro', fee: MANUAL_LAUNDER_FEE, capacity: Infinity },
    ...Object.entries(businesses)
      .filter(([, lvl]) => lvl > 0)
      .map(([id, lvl]) => {
        const def = getBusiness(id)
        return def ? { id, name: def.name, fee: def.launderFee * 0.8, capacity: def.launderPerMin * lvl * 4 } : null
      })
      .filter((t): t is Target => t !== null),
  ]
  const bundle = Math.min(dirty, Math.max(200, Math.round(dirty * 0.25)))
  const disabled = dirty < 100 || suspended

  const loadOf = (id: string) => {
    const l = loads[id]
    return l ? l.amount * Math.pow(0.5, (now - l.at) / 120000) : 0
  }

  const send = (targetId: string) => {
    const r = useAgentStore.getState().launderBundle(targetId)
    notify(r, 'Lavanderia')
    if (!r.ok) return
    if ((r.risk ?? 0) >= 3) shakeScreen(0.6)
    gsap.fromTo(
      root.current?.querySelector(`[data-drop="${targetId}"]`) ?? null,
      { scale: 1.06 },
      { scale: 1, duration: 0.45, ease: 'back.out(3)' },
    )
  }

  const dropAt = (x: number, y: number): string | null =>
    (document.elementFromPoint(x, y)?.closest('[data-drop]') as HTMLElement | null)?.dataset.drop ?? null

  const onDown = (e: ReactPointerEvent) => {
    if (disabled) return
    ;(e.target as HTMLElement).setPointerCapture(e.pointerId)
    setDrag({ x: e.clientX, y: e.clientY })
  }
  const onMove = (e: ReactPointerEvent) => {
    if (!drag) return
    setDrag({ x: e.clientX, y: e.clientY })
    setHover(dropAt(e.clientX, e.clientY))
  }
  const onUp = (e: ReactPointerEvent) => {
    if (!drag) return
    const t = dropAt(e.clientX, e.clientY)
    setDrag(null)
    setHover(null)
    if (t) send(t)
  }

  return (
    <div ref={root} className="mt-4 rounded-2xl border border-line bg-black/30 p-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-semibold tracking-widest text-muted uppercase">Mesa da lavagem</span>
        <span className="text-[11px] text-muted">Maço: {formatCompactMoney(bundle)}</span>
      </div>
      <div className="mt-2 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
        <button
          type="button"
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={() => setDrag(null)}
          disabled={disabled}
          aria-label="Maço de Caixa 2: arraste até um destino ou use os botões"
          className="relative flex h-20 w-full shrink-0 touch-none items-center justify-center rounded-2xl border border-dashed border-gold/60 bg-gold/10 text-gold select-none disabled:opacity-40 sm:w-28"
          style={{ cursor: disabled ? 'not-allowed' : drag ? 'grabbing' : 'grab' }}
        >
          <Banknote size={30} aria-hidden="true" />
          <span className="absolute bottom-1 text-[10px] font-semibold">Arraste</span>
        </button>
        <ul className="grid flex-1 grid-cols-2 gap-2 sm:grid-cols-3">
          {targets.map((t) => {
            const conc = t.capacity === Infinity ? 0 : loadOf(t.id) / t.capacity
            const hot = conc > 1
            return (
              <li key={t.id}>
                <div
                  data-drop={t.id}
                  className={`flex h-full flex-col rounded-xl border p-2 text-[11px] transition ${
                    hover === t.id ? 'border-gold bg-gold/15' : hot ? 'border-crisis/60 bg-crisis/10' : 'border-line bg-card'
                  }`}
                >
                  <span className="flex items-center gap-1 font-semibold">
                    {t.id === 'mala' ? <Briefcase size={12} aria-hidden="true" /> : <Building2 size={12} aria-hidden="true" />}
                    <span className="truncate">{t.name}</span>
                  </span>
                  <span className="text-muted">Taxa {Math.round(t.fee * 100)}%</span>
                  {t.capacity !== Infinity ? (
                    <span className={hot ? 'text-crisis' : 'text-muted'}>
                      Concentração {Math.round(conc * 100)}%{hot ? ' · na mira' : ''}
                    </span>
                  ) : (
                    <span className="text-muted">Rápida, mas cara</span>
                  )}
                  <button
                    type="button"
                    disabled={disabled}
                    onClick={() => send(t.id)}
                    className="mt-1 min-h-8 rounded-lg border border-line text-[11px] text-zinc-200 hover:border-gold/60 disabled:opacity-40"
                  >
                    Mandar maço
                  </button>
                </div>
              </li>
            )
          })}
        </ul>
      </div>
      {targets.length === 1 ? (
        <p className="mt-2 text-[10px] text-muted">Abra empresas de fachada abaixo: elas cobram menos, mas carga demais numa só vira alerta.</p>
      ) : null}
      {drag ? (
        <div
          className="pointer-events-none fixed z-[80] flex h-12 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-lg border border-gold bg-gold/80 text-black shadow-[0_10px_30px_rgb(0_0_0/0.6)]"
          style={{ left: drag.x, top: drag.y, rotate: '-6deg' }}
          aria-hidden="true"
        >
          <Banknote size={22} />
        </div>
      ) : null}
    </div>
  )
}
