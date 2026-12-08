export interface TickerItem {
  id: string
  text: string
  tone?: 'good' | 'bad' | 'neutral' | 'scandal'
}

/** Manchetes de plantão que completam a faixa quando ainda há pouca notícia do jogo. */
const FILLERS: TickerItem[] = [
  { id: 'f1', text: 'Mercado aquecido: diretores circulam pelos hotéis da capital com pastas debaixo do braço', tone: 'neutral' },
  { id: 'f2', text: 'Arbitragem na mira: comissão promete "transparência total" pela décima vez no ano', tone: 'scandal' },
  { id: 'f3', text: 'Copa do Brasil: sorteio da próxima fase reserva clássicos e viagens de 3 mil quilômetros', tone: 'good' },
  { id: 'f4', text: 'Crise no vestiário: elenco reclama do horário do treino e do sabor do isotônico', tone: 'bad' },
  { id: 'f5', text: 'Empresários disputam joia de 16 anos que ainda nem tem chuteira própria', tone: 'neutral' },
]

const DOT: Record<NonNullable<TickerItem['tone']>, string> = {
  good: 'bg-money',
  bad: 'bg-crisis',
  scandal: 'bg-gold',
  neutral: 'bg-zinc-400',
}

interface NewsTickerProps {
  items: TickerItem[]
  /** Etiqueta vermelha pulsante. */
  tag?: 'AO VIVO' | 'BASTIDORES' | 'PLANTÃO'
  className?: string
}

/** "Plantão da Bola": faixa de TV com manchetes deslizando sem parar. */
export function NewsTicker({ items: own, tag = 'AO VIVO', className = '' }: NewsTickerProps) {
  const items = own.length >= 5 ? own : [...own, ...FILLERS.slice(0, 5 - own.length)]
  const totalChars = items.reduce((s, i) => s + i.text.length, 0)
  // Velocidade constante de leitura: ~9 caracteres por segundo.
  const duration = Math.max(20, Math.round(totalChars / 9))
  const row = (copy: number) =>
    items.map((item) => (
      <span key={`${copy}-${item.id}`} className="flex shrink-0 items-center gap-2 pr-8" aria-hidden={copy > 0 ? true : undefined}>
        <span className={`h-1.5 w-1.5 shrink-0 rotate-45 ${DOT[item.tone ?? 'neutral']}`} />
        <span className="whitespace-nowrap">{item.text}</span>
      </span>
    ))

  return (
    <div
      className={`group flex h-8 items-stretch overflow-hidden border-y border-white/5 bg-black/60 text-xs text-zinc-200 ${className}`}
      role="marquee"
      aria-label="Plantão da Bola: últimas notícias"
    >
      <div className="relative z-10 flex shrink-0 items-center gap-1.5 bg-crisis px-2.5 font-display text-xs font-bold tracking-[0.18em] text-white shadow-[6px_0_14px_rgb(0_0_0/0.6)]">
        <span className="animate-live-pulse h-1.5 w-1.5 rounded-full bg-white" aria-hidden="true" />
        {tag}
      </div>
      <div className="hidden shrink-0 items-center bg-zinc-100 px-2 font-display text-xs font-bold tracking-widest text-zinc-900 sm:flex">
        Plantão da Bola
      </div>
      <div className="relative min-w-0 flex-1 overflow-hidden">
        <div
          className="animate-ticker flex h-full w-max items-center group-hover:[animation-play-state:paused]"
          style={{ animationDuration: `${duration}s` }}
        >
          {row(0)}
          {row(1)}
        </div>
        <div className="pointer-events-none absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-black/80 to-transparent" />
      </div>
    </div>
  )
}
