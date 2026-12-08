import { ArrowLeft, CheckCheck, MessageCircle } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { canAfford, chooseReply } from '../../../lib/phoneEngine'
import { usePhoneStore } from '../../../stores/phoneStore'
import type { PhoneMode, PhoneThread } from '../../../types/phone'
import { clock, useThreads } from '../usePhoneData'

function Avatar({ thread, size = 40 }: { thread: PhoneThread; size?: number }) {
  return (
    <span
      className="flex shrink-0 items-center justify-center rounded-full font-display text-sm text-black"
      style={{ width: size, height: size, backgroundColor: thread.color }}
      aria-hidden="true"
    >
      {thread.initials}
    </span>
  )
}

const lastLine = (t: PhoneThread): string => {
  const last = t.messages[t.messages.length - 1]
  if (t.pending) return 'digitando…'
  return last ? `${last.from === 'me' ? 'Você: ' : ''}${last.text}` : ''
}

function ThreadView({ thread }: { thread: PhoneThread }) {
  const openThread = usePhoneStore((s) => s.openThread)
  const [error, setError] = useState('')
  const endRef = useRef<HTMLDivElement>(null)
  const count = thread.messages.length + (thread.pending ? 1 : 0)
  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'end' })
  }, [count, thread.options.length])
  const status = thread.pending ? 'digitando…' : thread.options.length > 0 ? 'online' : `visto por último às ${clock(thread.updatedAt)}`

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-2 border-b border-white/5 bg-zinc-900/80 px-2 py-2">
        <button
          type="button"
          onClick={() => openThread(null)}
          aria-label="Voltar para as conversas"
          className="flex h-8 w-8 items-center justify-center rounded-full text-zinc-300 hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-money focus-visible:outline-none"
        >
          <ArrowLeft size={18} aria-hidden="true" />
        </button>
        <Avatar thread={thread} size={34} />
        <div className="min-w-0">
          <div className="truncate text-sm font-semibold text-white">{thread.contactName}</div>
          <div className={`truncate text-[10px] ${thread.pending ? 'text-money' : 'text-zinc-500'}`}>{status}</div>
        </div>
      </div>

      <div className="flex-1 space-y-1.5 overflow-y-auto px-3 py-3" role="log" aria-live="polite" aria-label={`Conversa com ${thread.contactName}`}>
        {thread.messages.map((m) =>
          m.from === 'sys' ? (
            <p key={m.id} className="mx-auto max-w-[90%] rounded-lg bg-white/5 px-2.5 py-1 text-center text-[10px] text-zinc-400">
              {m.text}
            </p>
          ) : (
            <div key={m.id} className={`flex ${m.from === 'me' ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-[82%] rounded-2xl px-3 py-1.5 text-[13px] leading-snug ${
                  m.from === 'me' ? 'rounded-br-sm bg-emerald-700 text-white' : 'rounded-bl-sm bg-zinc-800 text-zinc-100'
                }`}
              >
                {m.text}
                <span className="mt-0.5 flex items-center justify-end gap-0.5 font-mono text-[9px] opacity-60">
                  {clock(m.at)}
                  {m.from === 'me' ? <CheckCheck size={11} aria-hidden="true" /> : null}
                </span>
              </div>
            </div>
          ),
        )}
        {thread.pending ? (
          <div className="flex justify-start" aria-label={`${thread.contactName} está digitando`}>
            <div className="flex gap-1 rounded-2xl rounded-bl-sm bg-zinc-800 px-3 py-2.5">
              {[0, 1, 2].map((i) => (
                <span key={i} className="animate-live-pulse h-1.5 w-1.5 rounded-full bg-zinc-400" style={{ animationDelay: `${i * 0.18}s` }} />
              ))}
            </div>
          </div>
        ) : null}
        <div ref={endRef} />
      </div>

      {thread.options.length > 0 ? (
        <div className="space-y-1.5 border-t border-white/5 bg-zinc-950 p-2">
          {error ? (
            <p role="alert" className="px-1 text-[11px] text-crisis">
              {error}
            </p>
          ) : null}
          {thread.options.map((o) => {
            const ok = canAfford(thread.mode, o.effect)
            return (
              <button
                key={o.id}
                type="button"
                disabled={!ok}
                onClick={() => {
                  const res = chooseReply(thread.id, o.id)
                  setError(res.ok ? '' : res.message)
                }}
                className="flex w-full items-center justify-between gap-2 rounded-xl border border-money/30 bg-money/10 px-3 py-2 text-left text-[13px] text-white transition hover:bg-money/20 focus-visible:ring-2 focus-visible:ring-money focus-visible:outline-none disabled:cursor-not-allowed disabled:border-white/10 disabled:bg-white/5 disabled:text-zinc-500"
              >
                <span>{o.text}</span>
                {o.hint ? <span className="shrink-0 text-right font-mono text-[10px] text-gold">{ok ? o.hint : 'Sem saldo'}</span> : null}
              </button>
            )
          })}
        </div>
      ) : (
        <p className="border-t border-white/5 bg-zinc-950 px-3 py-2.5 text-center text-[11px] text-zinc-500">Nenhuma resposta pendente nesta conversa.</p>
      )}
    </div>
  )
}

/** App 1: Zap da Bola (mensagens e propostas). */
export function ZapApp({ mode }: { mode: PhoneMode }) {
  const threads = useThreads(mode)
  const activeId = usePhoneStore((s) => s.activeThreadId)
  const openThread = usePhoneStore((s) => s.openThread)
  const active = threads.find((t) => t.id === activeId)

  useEffect(() => {
    if (active && active.unread > 0) usePhoneStore.getState().markRead(active.id)
  }, [active, active?.unread])

  if (active) return <ThreadView thread={active} />
  if (threads.length === 0) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-2 px-8 text-center text-zinc-500">
        <MessageCircle size={36} aria-hidden="true" />
        <p className="text-sm">Nenhuma conversa ainda.</p>
        <p className="text-xs">Joga um pouco e o telefone começa a tocar: atletas, clubes e contatos escrevem aqui.</p>
      </div>
    )
  }
  return (
    <ul className="h-full divide-y divide-white/5 overflow-y-auto" aria-label="Conversas">
      {threads.map((t) => (
        <li key={t.id}>
          <button
            type="button"
            onClick={() => openThread(t.id)}
            className="flex w-full items-center gap-3 px-3 py-2.5 text-left transition hover:bg-white/5 focus-visible:bg-white/5 focus-visible:outline-none"
          >
            <Avatar thread={t} />
            <span className="min-w-0 flex-1">
              <span className="flex items-baseline justify-between gap-2">
                <span className="truncate text-sm font-semibold text-white">{t.contactName}</span>
                <span className="shrink-0 font-mono text-[10px] text-zinc-500">{clock(t.updatedAt)}</span>
              </span>
              <span className="flex items-center justify-between gap-2">
                <span className={`truncate text-xs ${t.pending ? 'text-money' : 'text-zinc-400'}`}>{lastLine(t)}</span>
                {t.unread > 0 ? (
                  <span className="flex h-4.5 min-w-4.5 shrink-0 items-center justify-center rounded-full bg-money px-1 font-mono text-[10px] font-bold text-black">{t.unread}</span>
                ) : t.options.length > 0 ? (
                  <span className="shrink-0 rounded-full bg-gold/20 px-1.5 text-[9px] font-semibold text-gold">responder</span>
                ) : null}
              </span>
            </span>
          </button>
        </li>
      ))}
    </ul>
  )
}
