import { useMemo } from 'react'
import { ArrowUpDown, GitCompare, Search, X } from 'lucide-react'
import { POSITION_LABELS } from '../../../data/agent/players'
import { transferValue } from '../../../data/president/squadPool'
import { formatCompactMoney } from '../../../lib/format'
import type { Position } from '../../../types/agent'
import type { SquadPlayer } from '../../../types/president'
import { ActionButton } from '../../shared/ui'

export type MarketSort = 'overall' | 'valor' | 'idade' | 'salario'

export interface MarketFilters {
  query: string
  position: Position | 'todas'
  sort: MarketSort
  youngOnly: boolean
  affordableOnly: boolean
}

export const DEFAULT_MARKET_FILTERS: MarketFilters = {
  query: '',
  position: 'todas',
  sort: 'overall',
  youngOnly: false,
  affordableOnly: false,
}

const SORT_LABELS: Record<MarketSort, string> = {
  overall: 'Overall',
  valor: 'Valor',
  idade: 'Mais jovens',
  salario: 'Menor salário',
}

const POSITIONS: Position[] = ['GOL', 'ZAG', 'LAT', 'VOL', 'MEI', 'PNT', 'ATA']

const normalize = (t: string) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

/** Aplica busca, posição, idade, orçamento e ordenação à lista do mercado. */
export function filterMarket(market: SquadPlayer[], f: MarketFilters, budget: number): SquadPlayer[] {
  const q = normalize(f.query.trim())
  const out = market.filter((p) => {
    if (f.position !== 'todas' && p.position !== f.position) return false
    if (f.youngOnly && p.age > 23) return false
    if (f.affordableOnly && transferValue(p) * 0.5 > budget) return false
    if (q && !normalize(`${p.nickname} ${p.name} ${p.fromClub ?? ''}`).includes(q)) return false
    return true
  })
  const key: Record<MarketSort, (p: SquadPlayer) => number> = {
    overall: (p) => -p.overall,
    valor: (p) => -transferValue(p),
    idade: (p) => p.age,
    salario: (p) => p.salary,
  }
  return out.sort((a, b) => key[f.sort](a) - key[f.sort](b) || b.overall - a.overall)
}

export function MarketToolbar({
  filters,
  onChange,
  shown,
  total,
}: {
  filters: MarketFilters
  onChange: (f: MarketFilters) => void
  shown: number
  total: number
}) {
  const set = (patch: Partial<MarketFilters>) => onChange({ ...filters, ...patch })
  const chip = (active: boolean) =>
    `rounded-lg border px-2 py-1 text-[11px] font-semibold ${active ? 'border-gold bg-gold/15 text-gold' : 'border-line text-muted'}`
  return (
    <div className="mb-3 space-y-2 rounded-2xl border border-line bg-black/30 p-3">
      <label className="flex items-center gap-2 rounded-lg border border-line bg-black/40 px-2 py-1.5">
        <Search size={13} className="text-muted" aria-hidden="true" />
        <input
          type="search"
          value={filters.query}
          onChange={(e) => set({ query: e.target.value })}
          placeholder="Buscar por nome ou clube"
          aria-label="Buscar atleta no mercado"
          className="w-full bg-transparent text-xs outline-none placeholder:text-muted"
        />
      </label>
      <div className="flex flex-wrap gap-1" role="group" aria-label="Filtrar por posição">
        <button type="button" className={chip(filters.position === 'todas')} aria-pressed={filters.position === 'todas'} onClick={() => set({ position: 'todas' })}>
          Todas
        </button>
        {POSITIONS.map((pos) => (
          <button
            key={pos}
            type="button"
            title={POSITION_LABELS[pos]}
            className={chip(filters.position === pos)}
            aria-pressed={filters.position === pos}
            onClick={() => set({ position: pos })}
          >
            {pos}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-1">
        <ArrowUpDown size={12} className="text-muted" aria-hidden="true" />
        {(Object.keys(SORT_LABELS) as MarketSort[]).map((key) => (
          <button key={key} type="button" className={chip(filters.sort === key)} aria-pressed={filters.sort === key} onClick={() => set({ sort: key })}>
            {SORT_LABELS[key]}
          </button>
        ))}
        <button type="button" className={chip(filters.youngOnly)} aria-pressed={filters.youngOnly} onClick={() => set({ youngOnly: !filters.youngOnly })}>
          Até 23 anos
        </button>
        <button type="button" className={chip(filters.affordableOnly)} aria-pressed={filters.affordableOnly} onClick={() => set({ affordableOnly: !filters.affordableOnly })}>
          Cabe no cofre
        </button>
      </div>
      <div className="text-[11px] text-muted">
        {shown} de {total} atletas
      </div>
    </div>
  )
}

const ROWS: { label: string; get: (p: SquadPlayer) => number; fmt: (n: number) => string; better: 'high' | 'low' }[] = [
  { label: 'Overall', get: (p) => p.overall, fmt: (n) => String(n), better: 'high' },
  { label: 'Idade', get: (p) => p.age, fmt: (n) => `${n} anos`, better: 'low' },
  { label: 'Forma', get: (p) => p.form, fmt: (n) => n.toFixed(1), better: 'high' },
  { label: 'Moral', get: (p) => p.morale, fmt: (n) => String(Math.round(n)), better: 'high' },
  { label: 'Valor', get: (p) => transferValue(p), fmt: formatCompactMoney, better: 'low' },
  { label: 'Salário/rod.', get: (p) => p.salary, fmt: formatCompactMoney, better: 'low' },
]

/** Compara um atleta do mercado com o titular da mesma posição (ou com outro atleta do mercado). */
export function ComparePanel({
  picked,
  squad,
  onRemove,
  onClear,
}: {
  picked: SquadPlayer[]
  squad: SquadPlayer[]
  onRemove: (id: string) => void
  onClear: () => void
}) {
  const [a, b] = useMemo<[SquadPlayer | undefined, SquadPlayer | undefined]>(() => {
    if (picked.length >= 2) return [picked[0], picked[1]]
    const first = picked[0]
    if (!first) return [undefined, undefined]
    const mine = squad
      .filter((p) => p.position === first.position)
      .sort((x, y) => Number(y.starter) - Number(x.starter) || y.overall - x.overall)[0]
    return [first, mine]
  }, [picked, squad])

  if (!a) return null
  const labelB = picked.length >= 2 ? b?.nickname : b ? `${b.nickname} (seu elenco)` : 'Sem ninguém na posição'
  return (
    <div className="mb-3 rounded-2xl border border-gold/40 bg-gold/5 p-3" role="region" aria-label="Comparação de atletas">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-gold">
          <GitCompare size={13} aria-hidden="true" /> Comparação
        </div>
        <ActionButton size="sm" variant="ghost" onClick={onClear}>
          <X size={12} aria-hidden="true" /> Limpar
        </ActionButton>
      </div>
      <div className="mt-2 grid grid-cols-[1fr_auto_1fr] items-center gap-x-2 gap-y-1 text-xs">
        <button type="button" onClick={() => onRemove(a.id)} className="truncate text-left font-semibold underline decoration-white/20" title="Remover da comparação">
          {a.nickname}
        </button>
        <span className="text-[10px] text-muted uppercase">vs</span>
        <span className="truncate text-right font-semibold">{labelB}</span>
        {b
          ? ROWS.map((row) => {
              const va = row.get(a)
              const vb = row.get(b)
              const aWins = row.better === 'high' ? va > vb : va < vb
              const bWins = row.better === 'high' ? vb > va : vb < va
              return (
                <div key={row.label} className="contents">
                  <span className={`tabular-nums ${aWins ? 'font-bold text-money' : 'text-zinc-300'}`}>{row.fmt(va)}</span>
                  <span className="text-center text-[10px] text-muted">{row.label}</span>
                  <span className={`text-right tabular-nums ${bWins ? 'font-bold text-money' : 'text-zinc-300'}`}>{row.fmt(vb)}</span>
                </div>
              )
            })
          : null}
      </div>
      {picked.length === 1 ? <p className="mt-2 text-[10px] text-muted">Marque outro atleta do mercado para compará-los entre si.</p> : null}
    </div>
  )
}
