import { ArrowLeft, Flame, Star, Users, Wallet, Zap } from 'lucide-react'
import { getUltrasRank } from '../../data/ultras'
import { formatCompactMoney, formatMoney } from '../../lib/format'
import { seasonYear } from '../../lib/ultrasEngine'
import { ULTRAS_WEEKS_PER_SEASON } from '../../data/ultras'
import { useUltrasStore } from '../../stores/ultrasStore'
import { CloudSyncBadge } from '../auth/CloudSyncBadge'
import { HelpButton } from '../tutorial/HelpButton'
import { StatBar } from '../ui/StatBar'
import { GroupBadge, formatMembers } from './shared'

export function UltrasHeader({ onBack }: { onBack: () => void }) {
  const s = useUltrasStore()
  if (!s.group || !s.leader) return null
  const rank = getUltrasRank(s.rank)
  const box = 'rounded-xl border border-white/5 border-t-white/10 bg-white/[0.03] px-2 py-1.5'

  return (
    <header className="glass-bar sticky top-0 z-30 border-b border-white/5 shadow-[0_10px_30px_-15px_rgb(0_0_0/0.9)]">
      <div className="mx-auto max-w-5xl px-3 pt-2.5 pb-2 sm:px-4">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onBack}
            aria-label="Voltar ao Hub"
            className="rounded-xl border border-white/10 bg-white/5 p-2 text-muted transition hover:text-white lg:hidden"
          >
            <ArrowLeft size={16} />
          </button>
          <GroupBadge group={s.group} size={30} highlight />
          <div className="min-w-0 flex-1">
            <div className="truncate font-display text-xl leading-none font-bold tracking-wide text-crisis">{s.group.name}</div>
            <div className="truncate text-[11px] text-muted">
              {rank.name} · {s.leader.nickname}, {s.leader.age} anos · Temporada {seasonYear(s.season)}, semana {Math.min(s.week, ULTRAS_WEEKS_PER_SEASON)}/{ULTRAS_WEEKS_PER_SEASON}
            </div>
          </div>
          <HelpButton />
          <CloudSyncBadge compact />
        </div>
        <div className="mt-2 grid grid-cols-4 gap-1.5 text-[11px]">
          <div className={box}>
            <div className="flex items-center gap-1 text-muted">
              <Wallet size={11} className="text-money" aria-hidden="true" /> Caixa
            </div>
            <div className={`truncate text-[13px] font-bold tabular-nums ${s.cash < 0 ? 'text-crisis' : 'text-money'}`} title={formatMoney(s.cash)}>
              {formatCompactMoney(s.cash)}
            </div>
          </div>
          <div className={box}>
            <div className="flex items-center gap-1 text-muted">
              <Users size={11} className="text-vip" aria-hidden="true" /> Membros
            </div>
            <div className="text-[13px] font-bold tabular-nums">{formatMembers(s.members)}</div>
          </div>
          <div className={box}>
            <div className="flex items-center gap-1 text-muted">
              <Star size={11} className="text-gold" aria-hidden="true" /> Respeito
            </div>
            <div className="text-[13px] font-bold text-gold tabular-nums">{Math.round(s.status.respeito)}</div>
          </div>
          <div className={box}>
            <div className="flex items-center gap-1 text-muted">
              <Flame size={11} className="text-crisis" aria-hidden="true" /> Calor
            </div>
            <div className={`text-[13px] font-bold tabular-nums ${s.status.calor >= 40 ? 'text-crisis' : ''}`}>{Math.round(s.status.calor)}</div>
          </div>
        </div>
        <StatBar
          className="mt-2"
          value={s.status.energia}
          accent="crisis"
          dangerBelow={20}
          label="Energia"
          icon={<Zap size={11} aria-hidden="true" />}
          display={`${Math.round(s.status.energia)}/100`}
        />
      </div>
    </header>
  )
}
