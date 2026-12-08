import { getRealClub } from '../../data/realClubs'
import { getCareerTier } from '../../data/playerCareer/tiers'
import { formatCompactMoney } from '../../lib/format'
import type { CareerClubRef, CareerStatus } from '../../types/playerCareer'
import { ClubBadge } from '../ui/ClubBadge'
import { usePlayerCareerStore } from '../../stores/playerCareerStore'
import { notify } from '../../stores/toastStore'

/** Escudo de um clube da carreira: cores reais do banco, várzea redonda e Europa em formato francês. */
export function CareerClubBadge({ club, size = 28, highlight = false }: { club: CareerClubRef; size?: number; highlight?: boolean }) {
  const real = club.kind === 'real' ? getRealClub(club.id) : undefined
  const colors = real
    ? { primary: real.primary, secondary: real.secondary, tertiary: real.tertiary, pattern: real.pattern }
    : { primary: club.primary, secondary: club.secondary, pattern: club.tier === 'varzea' ? ('vertical' as const) : ('halves' as const) }
  const shape = club.tier === 'varzea' ? 'round' : club.tier === 'europa' ? 'french' : 'classic'
  return <ClubBadge short={club.short} colors={colors} shape={shape} size={size} highlight={highlight} title={club.name} />
}

/** Escudo + nome + patamar numa linha. */
export function CareerClubTag({ club, size = 22 }: { club: CareerClubRef; size?: number }) {
  return (
    <span className="inline-flex min-w-0 items-center gap-1.5">
      <CareerClubBadge club={club} size={size} />
      <span className="truncate font-semibold">{club.name}</span>
      <span className="shrink-0 text-[10px] text-muted">{getCareerTier(club.tier).short}</span>
    </span>
  )
}

export const STATUS_LABELS: Record<keyof CareerStatus, string> = {
  energia: 'Energia',
  condicao: 'Condição física',
  moral: 'Moral',
  fama: 'Fama',
  disciplina: 'Disciplina',
  relacaoTecnico: 'Técnico',
  relacaoElenco: 'Elenco',
  relacaoTorcida: 'Torcida',
}

/** Resumo legível de efeitos (status, dinheiro, seguidores). */
export function effectChips(fx: { status?: Partial<CareerStatus>; cash?: number; followers?: number }): string[] {
  const out: string[] = []
  for (const [k, v] of Object.entries(fx.status ?? {}) as [keyof CareerStatus, number][]) {
    if (!v) continue
    out.push(`${v > 0 ? '+' : '−'}${Math.abs(v)} ${STATUS_LABELS[k]}`)
  }
  if (fx.cash) out.push(`${fx.cash > 0 ? '+' : '−'}${formatCompactMoney(Math.abs(fx.cash))}`)
  if (fx.followers) out.push(`${fx.followers > 0 ? '+' : '−'}${Math.abs(fx.followers).toLocaleString('pt-BR')} seguidores`)
  return out
}

/** Executa uma ação da store e mostra o resultado em toast. */
export const runCareer = (fn: (s: ReturnType<typeof usePlayerCareerStore.getState>) => { ok: boolean; message: string }, title?: string): void => {
  notify(fn(usePlayerCareerStore.getState()), title)
}

export const formatFollowers = (n: number): string =>
  n >= 1_000_000 ? `${(n / 1_000_000).toFixed(1).replace('.', ',')} mi` : n >= 1000 ? `${(n / 1000).toFixed(1).replace('.', ',')} mil` : String(Math.round(n))
