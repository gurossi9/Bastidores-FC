import { getRealClub } from '../../data/realClubs'
import { formatCompactMoney } from '../../lib/format'
import { STATUS_LABELS } from '../../lib/ultrasEngine'
import { useUltrasStore } from '../../stores/ultrasStore'
import { notify } from '../../stores/toastStore'
import type { UltrasEffects, UltrasGroupIdentity } from '../../types/ultras'
import { ClubBadge } from '../ui/ClubBadge'

/** Escudo de um clube real (cores do banco de clubes). */
export function RealClubBadge({ clubId, size = 28, highlight = false }: { clubId: string; size?: number; highlight?: boolean }) {
  const club = getRealClub(clubId)
  if (!club) return null
  return (
    <ClubBadge
      short={club.short}
      colors={{ primary: club.primary, secondary: club.secondary, tertiary: club.tertiary, pattern: club.pattern }}
      size={size}
      highlight={highlight}
      title={club.name}
    />
  )
}

/** Escudo da organizada (sempre fictícia): sigla própria, faixa diagonal nas cores do clube apoiado. */
export function GroupBadge({ group, size = 32, highlight = false }: { group: UltrasGroupIdentity; size?: number; highlight?: boolean }) {
  return (
    <ClubBadge
      short={group.short.slice(0, 4)}
      colors={{ primary: group.primary, secondary: group.secondary, pattern: 'sash' }}
      shape="round"
      size={size}
      highlight={highlight}
      title={group.name}
    />
  )
}

export function RealClubTag({ clubId, size = 22 }: { clubId: string; size?: number }) {
  const club = getRealClub(clubId)
  return (
    <span className="inline-flex min-w-0 items-center gap-1.5">
      <RealClubBadge clubId={clubId} size={size} />
      <span className="truncate font-semibold">{club?.name ?? 'Clube'}</span>
    </span>
  )
}

/** Resumo legível de efeitos (medidores, dinheiro, membros). */
export function effectChips(fx: UltrasEffects | undefined): string[] {
  if (!fx) return []
  const out: string[] = []
  for (const [k, v] of Object.entries(fx.status ?? {}) as [keyof typeof STATUS_LABELS, number][]) {
    if (!v) continue
    out.push(`${v > 0 ? '+' : '−'}${Math.abs(v)} ${STATUS_LABELS[k]}`)
  }
  if (fx.cash) out.push(`${fx.cash > 0 ? '+' : '−'}${formatCompactMoney(Math.abs(fx.cash))}`)
  if (fx.members) out.push(`${fx.members > 0 ? '+' : '−'}${Math.abs(fx.members)} membros`)
  if (fx.wingMood) out.push(`${fx.wingMood > 0 ? '+' : '−'}${Math.abs(fx.wingMood)} humor das alas`)
  if (fx.rivalTension) out.push(`${fx.rivalTension > 0 ? '+' : '−'}${Math.abs(fx.rivalTension)} tensão com o rival`)
  return out
}

/** Executa uma ação da store e mostra o resultado em toast. */
export const runUltras = (fn: (s: ReturnType<typeof useUltrasStore.getState>) => { ok: boolean; message: string }, title?: string): void => {
  notify(fn(useUltrasStore.getState()), title)
}

export const formatMembers = (n: number): string => Math.round(n).toLocaleString('pt-BR')
