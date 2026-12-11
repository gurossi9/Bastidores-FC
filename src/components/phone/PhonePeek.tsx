import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { X } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { canAfford, chooseReply } from '../../lib/phoneEngine'
import { usePhoneStore } from '../../stores/phoneStore'
import { notify } from '../../stores/toastStore'
import type { PhoneMode, PhoneThread } from '../../types/phone'

gsap.registerPlugin(useGSAP)

const TYPING_MS = 1100
const VISIBLE_MS = 9000

/** Notificação que salta do celular: "digitando…", a mensagem e respostas rápidas sem abrir o aparelho. */
export function PhonePeek({ mode }: { mode: PhoneMode }) {
  const threads = usePhoneStore((s) => s.threads)
  const openThread = usePhoneStore((s) => s.openThread)
  const setOpen = usePhoneStore((s) => s.setOpen)
  const setApp = usePhoneStore((s) => s.setApp)
  const markRead = usePhoneStore((s) => s.markRead)
  const root = useRef<HTMLDivElement>(null)
  const seen = useRef<Map<string, number> | null>(null)
  const [peek, setPeek] = useState<{ threadId: string; typing: boolean } | null>(null)

  // A conversa não lida mais recente com mensagem nova desde a última olhada.
  const latest = useMemo(
    () =>
      threads
        .filter((t) => t.mode === mode && t.unread > 0)
        .sort((a, b) => b.updatedAt - a.updatedAt)[0] as PhoneThread | undefined,
    [threads, mode],
  )

  useEffect(() => {
    if (seen.current === null) {
      // Primeira montagem: o que já estava lá não vira notificação.
      seen.current = new Map(threads.map((t) => [t.id, t.updatedAt]))
      return
    }
    if (!latest || seen.current.get(latest.id) === latest.updatedAt) return
    seen.current.set(latest.id, latest.updatedAt)
    setPeek({ threadId: latest.id, typing: true })
    const t1 = window.setTimeout(() => setPeek((p) => (p ? { ...p, typing: false } : p)), TYPING_MS)
    const t2 = window.setTimeout(() => setPeek(null), TYPING_MS + VISIBLE_MS)
    return () => {
      window.clearTimeout(t1)
      window.clearTimeout(t2)
    }
  }, [latest, threads])

  useGSAP(
    () => {
      if (!peek || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
      gsap.fromTo('.peek-card', { y: 24, autoAlpha: 0, scale: 0.92 }, { y: 0, autoAlpha: 1, scale: 1, duration: 0.45, ease: 'back.out(1.8)' })
      gsap.fromTo('.peek-card', { rotate: -2 }, { rotate: 0, duration: 0.5, ease: 'elastic.out(1.4, 0.3)' })
    },
    { dependencies: [peek?.threadId], scope: root },
  )

  const thread = peek ? threads.find((t) => t.id === peek.threadId) : undefined
  if (!peek || !thread) return null
  const last = [...thread.messages].reverse().find((m) => m.from === 'them')
  const options = thread.options.slice(0, 3)

  const reply = (optionId: string) => {
    const r = chooseReply(thread.id, optionId)
    notify(r, thread.contactName)
    setPeek(null)
  }
  const openFull = () => {
    setApp('zap')
    openThread(thread.id)
    markRead(thread.id)
    setOpen(true)
    setPeek(null)
  }

  return (
    <div
      ref={root}
      className="fixed right-3 bottom-[calc(9.75rem+env(safe-area-inset-bottom))] z-[56] w-[min(20rem,calc(100vw-1.5rem))] lg:right-6 lg:bottom-24"
      role="status"
      aria-live="polite"
    >
      <div className="peek-card rounded-2xl border border-white/10 bg-gradient-to-b from-zinc-800/95 to-zinc-950/95 p-3 shadow-[0_20px_50px_-10px_rgb(0_0_0/0.9)] backdrop-blur">
        <div className="flex items-center gap-2">
          <span
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-white"
            style={{ background: thread.color }}
            aria-hidden="true"
          >
            {thread.initials}
          </span>
          <button type="button" onClick={openFull} className="min-w-0 flex-1 text-left">
            <div className="truncate text-sm font-semibold">{thread.contactName}</div>
            <div className="truncate text-[10px] text-muted">{thread.role}</div>
          </button>
          <button type="button" onClick={() => setPeek(null)} aria-label="Dispensar notificação" className="rounded-lg p-1.5 text-muted hover:text-white">
            <X size={14} />
          </button>
        </div>
        {peek.typing ? (
          <div className="mt-2 inline-flex items-center gap-1 rounded-2xl rounded-tl-sm bg-white/10 px-3 py-2" aria-label="digitando">
            {[0, 1, 2].map((i) => (
              <span key={i} className="h-1.5 w-1.5 animate-bounce rounded-full bg-zinc-300" style={{ animationDelay: `${i * 0.15}s` }} />
            ))}
          </div>
        ) : (
          <>
            <p className="mt-2 rounded-2xl rounded-tl-sm bg-white/10 px-3 py-2 text-xs leading-snug text-zinc-100">{last?.text ?? 'Nova mensagem'}</p>
            {options.length ? (
              <div className="mt-2 flex flex-col gap-1.5">
                {options.map((o) => {
                  const ok = canAfford(mode, o.effect)
                  return (
                    <button
                      key={o.id}
                      type="button"
                      disabled={!ok}
                      onClick={() => reply(o.id)}
                      className="min-h-9 rounded-xl border border-money/40 bg-money/10 px-3 py-1.5 text-left text-xs text-money transition hover:bg-money/20 disabled:opacity-40"
                    >
                      {o.text}
                      {o.hint ? <span className="ml-1 text-[10px] text-muted">({o.hint})</span> : null}
                    </button>
                  )
                })}
              </div>
            ) : (
              <button type="button" onClick={openFull} className="mt-2 text-[11px] text-money underline underline-offset-4">
                Abrir conversa
              </button>
            )}
          </>
        )}
      </div>
    </div>
  )
}
