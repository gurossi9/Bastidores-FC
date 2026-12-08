import { Radio, X } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { useFeedbackStore, type HeadlineFlash } from '../../stores/feedbackStore'

const URGENT_MS = 6500

const today = () =>
  new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' })

/** Alerta urgente estilo plantão de TV: faixa no topo que some sozinha. */
function UrgentAlert({ flash, onClose }: { flash: HeadlineFlash; onClose: () => void }) {
  useEffect(() => {
    const id = window.setTimeout(onClose, URGENT_MS)
    return () => window.clearTimeout(id)
  }, [onClose])
  const bar = flash.tone === 'good' ? 'from-money to-emerald-700' : flash.tone === 'bad' ? 'from-crisis to-red-800' : 'from-gold to-amber-700'
  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-[65] flex justify-center px-2 pt-[max(0.5rem,env(safe-area-inset-top))]">
      <div role="alert" className="animate-fade-up pointer-events-auto w-full max-w-2xl overflow-hidden rounded-2xl border border-white/10 bg-zinc-950/95 shadow-[0_20px_60px_-10px_rgb(0_0_0/0.9)] backdrop-blur-xl">
        <div className={`flex items-center gap-2 bg-gradient-to-r ${bar} px-3 py-1`}>
          <span className="animate-live-pulse h-2 w-2 rounded-full bg-white" aria-hidden="true" />
          <span className="font-display text-sm font-bold tracking-[0.2em] text-white">Plantão da Bola</span>
          <span className="ml-auto truncate font-display text-xs font-bold tracking-widest text-white/85">{flash.kicker}</span>
          <button type="button" onClick={onClose} aria-label="Fechar alerta" className="rounded p-0.5 text-white/80 hover:text-white">
            <X size={14} />
          </button>
        </div>
        <div className="flex items-start gap-3 px-3 py-2.5">
          <Radio size={18} className="mt-0.5 shrink-0 text-crisis" aria-hidden="true" />
          <div className="min-w-0">
            <div className="font-display text-xl leading-tight font-bold text-white">{flash.headline}</div>
            {flash.sub ? <div className="mt-0.5 text-xs text-zinc-300">{flash.sub}</div> : null}
          </div>
        </div>
        <div className="h-0.5 bg-white/10">
          <div className="h-full origin-left bg-white/60" style={{ animation: `shrink-x ${URGENT_MS}ms linear forwards` }} />
        </div>
        <style>{'@keyframes shrink-x{from{transform:scaleX(1)}to{transform:scaleX(0)}}'}</style>
      </div>
    </div>
  )
}

/** Capa de jornal esportivo para os grandes acontecimentos. */
function NewspaperCover({ flash, onClose }: { flash: HeadlineFlash; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    closeRef.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])
  const stamp = flash.tone === 'good' ? 'text-emerald-700 border-emerald-700' : flash.tone === 'bad' ? 'text-red-700 border-red-700' : 'text-amber-700 border-amber-700'

  return (
    <div className="fixed inset-0 z-[66] flex items-center justify-center p-3" role="presentation">
      <button type="button" aria-label="Fechar" className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={onClose} />
      <article
        role="dialog"
        aria-modal="true"
        aria-label={flash.headline}
        className="animate-fade-up relative w-full max-w-md rotate-[-0.6deg] overflow-hidden rounded-sm bg-[#f3ecd9] text-zinc-900 shadow-[0_40px_90px_-20px_rgb(0_0_0/0.95)]"
      >
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_10%,rgb(255_255_255/0.5),transparent_50%),radial-gradient(circle_at_90%_90%,rgb(120_90_40/0.18),transparent_55%)]" />
        <header className="relative border-b-4 border-double border-zinc-900 px-5 pt-4 pb-2 text-center">
          <div className="text-[10px] font-semibold tracking-[0.3em] text-zinc-600 uppercase">Edição extra · {today()}</div>
          <div className="font-serif text-4xl leading-none font-black tracking-tight" style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}>
            Gazeta da Bola
          </div>
          <div className="mt-1 flex justify-between text-[9px] font-semibold tracking-widest text-zinc-600 uppercase">
            <span>Ano XXIV · Nº 8.212</span>
            <span>R$ 4,50</span>
          </div>
        </header>
        <div className="relative px-5 pt-3 pb-5">
          <div className="inline-block bg-zinc-900 px-2 py-0.5 font-display text-xs font-bold tracking-[0.2em] text-[#f3ecd9]">
            {flash.kicker}
          </div>
          <h2 className="mt-2 font-display text-4xl leading-[0.95] font-bold text-zinc-950" style={{ fontFamily: 'var(--font-display)' }}>
            {flash.headline}
          </h2>
          <div className="mt-3 grid grid-cols-[1fr_96px] gap-3">
            <p className="text-sm leading-snug text-zinc-800 first-letter:float-left first-letter:mr-1 first-letter:font-serif first-letter:text-4xl first-letter:leading-none first-letter:font-black">
              {flash.sub ?? 'Os bastidores ferveram nas últimas horas, e a repercussão promete tomar as mesas redondas da semana.'}
            </p>
            <div
              className="relative h-28 overflow-hidden border border-zinc-900/40 bg-zinc-800"
              style={{ backgroundImage: 'radial-gradient(rgb(255 255 255 / 0.22) 1px, transparent 1.4px)', backgroundSize: '5px 5px' }}
              aria-hidden="true"
            >
              <svg viewBox="0 0 100 90" className="absolute inset-x-0 bottom-0 h-20 w-full opacity-80">
                <circle cx="50" cy="30" r="17" fill="#18181b" />
                <path d="M50 49 C28 49 14 60 10 90 L90 90 C86 60 72 49 50 49 Z" fill="#18181b" />
              </svg>
              <span className="absolute bottom-0 left-0 bg-black/70 px-1 text-[8px] text-white/80">Foto: arquivo</span>
            </div>
          </div>
          <div className={`animate-stamp absolute top-3 right-4 rounded border-[3px] px-2 py-0.5 font-display text-sm font-bold tracking-widest uppercase ${stamp}`}>
            Exclusivo
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            className="mt-4 w-full rounded-sm bg-zinc-900 py-2.5 font-display text-base font-bold tracking-widest text-[#f3ecd9] uppercase transition hover:bg-zinc-700 focus-visible:ring-2 focus-visible:ring-zinc-900 focus-visible:ring-offset-2 focus-visible:outline-none"
          >
            Virar a página
          </button>
        </div>
      </article>
    </div>
  )
}

/** Mostra o próximo grande evento da fila: capa de jornal ou plantão urgente de TV. */
export function NewspaperModal() {
  const flashes = useFeedbackStore((s) => s.flashes)
  const dismiss = useFeedbackStore((s) => s.dismissFlash)
  const urgent = flashes.find((f) => f.style === 'urgente')
  const cover = flashes.find((f) => f.style === 'jornal')
  if (!urgent && !cover) return null
  return createPortal(
    <>
      {cover ? <NewspaperCover key={cover.id} flash={cover} onClose={() => dismiss(cover.id)} /> : null}
      {urgent ? <UrgentAlert key={urgent.id} flash={urgent} onClose={() => dismiss(urgent.id)} /> : null}
    </>,
    document.body,
  )
}
