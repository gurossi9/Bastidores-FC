import { ArrowLeft, Heart, Star, Users, Wallet, Zap } from 'lucide-react'
import { getCareerTier } from '../../data/playerCareer/tiers'
import { formatCompactMoney, formatMoney } from '../../lib/format'
import { overallOf, seasonYear } from '../../lib/playerCareerEngine'
import { usePlayerCareerStore } from '../../stores/playerCareerStore'
import { CloudSyncBadge } from '../auth/CloudSyncBadge'
import { HelpButton } from '../tutorial/HelpButton'
import { StatBar } from '../ui/StatBar'
import { CareerClubBadge, formatFollowers } from './shared'

export function PlayerHeader({ onBack }: { onBack: () => void }) {
  const s = usePlayerCareerStore()
  if (!s.profile) return null
  const club = s.contract?.club ?? null
  const tier = getCareerTier(s.tier)
  const ovr = overallOf(s)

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
          {club ? <CareerClubBadge club={club} size={30} highlight /> : null}
          <div className="min-w-0 flex-1">
            <div className="truncate font-display text-xl leading-none font-bold tracking-wide text-vip">
              {s.profile.nickname} <span className="text-white">#{s.profile.shirtNumber}</span>
            </div>
            <div className="truncate text-[11px] text-muted">
              {club ? club.name : s.tier === 'varzea' ? 'Várzea' : 'Sem clube'} · {tier.short} · {s.profile.age} anos · Temporada {seasonYear(s.season)}, semana {s.week}/{tier.weeksPerSeason}
            </div>
          </div>
          <HelpButton />
          <CloudSyncBadge compact />
          <div className="rounded-xl border border-vip/40 bg-vip/10 px-2 py-1 text-center" title="Overall atual">
            <div className="font-display text-xl leading-none font-bold text-vip tabular-nums">{ovr}</div>
            <div className="text-[9px] tracking-widest text-muted uppercase">OVR</div>
          </div>
        </div>
        <div className="mt-2 grid grid-cols-4 gap-1.5 text-[11px]">
          <div className="rounded-xl border border-white/5 border-t-white/10 bg-white/[0.03] px-2 py-1.5">
            <div className="flex items-center gap-1 text-muted">
              <Wallet size={11} className="text-money" aria-hidden="true" /> Caixa
            </div>
            <div className="truncate text-[13px] font-bold text-money tabular-nums" title={formatMoney(s.cash)}>
              {formatCompactMoney(s.cash)}
            </div>
          </div>
          <div className="rounded-xl border border-white/5 border-t-white/10 bg-white/[0.03] px-2 py-1.5">
            <div className="flex items-center gap-1 text-muted">
              <Star size={11} className="text-gold" aria-hidden="true" /> Fama
            </div>
            <div className="text-[13px] font-bold text-gold tabular-nums">{Math.round(s.status.fama)}</div>
          </div>
          <div className="rounded-xl border border-white/5 border-t-white/10 bg-white/[0.03] px-2 py-1.5">
            <div className="flex items-center gap-1 text-muted">
              <Users size={11} className="text-vip" aria-hidden="true" /> Seguidores
            </div>
            <div className="truncate text-[13px] font-bold tabular-nums">{formatFollowers(s.followers)}</div>
          </div>
          <div className="rounded-xl border border-white/5 border-t-white/10 bg-white/[0.03] px-2 py-1.5">
            <div className="flex items-center gap-1 text-muted">
              <Heart size={11} className="text-crisis" aria-hidden="true" /> Moral
            </div>
            <div className="text-[13px] font-bold tabular-nums">{Math.round(s.status.moral)}</div>
          </div>
        </div>
        <StatBar
          className="mt-2"
          value={s.status.energia}
          accent="vip"
          dangerBelow={20}
          label="Energia"
          icon={<Zap size={11} aria-hidden="true" />}
          display={`${Math.round(s.status.energia)}/100`}
        />
      </div>
    </header>
  )
}
