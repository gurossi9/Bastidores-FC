import { ArrowLeft, Landmark, Megaphone, PiggyBank, Siren, Users, Zap } from 'lucide-react'
import { getDivision, IMPEACHMENT_THRESHOLD, ROUNDS_PER_SEASON } from '../../data/president/divisions'
import { formatCompactMoney, formatMoney } from '../../lib/format'
import { usePresidentStore } from '../../stores/presidentStore'
import { MiniBar } from '../shared/ui'
import { ClubCrest } from './ClubCrest'

export function PresidentHeader({ onBack }: { onBack: () => void }) {
  const profile = usePresidentStore((s) => s.profile)
  const res = usePresidentStore((s) => s.resources)
  const division = usePresidentStore((s) => s.division)
  const season = usePresidentStore((s) => s.season)
  const round = usePresidentStore((s) => s.round)
  if (!profile) return null
  const danger = res.approval < IMPEACHMENT_THRESHOLD + 10

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-bg/90 backdrop-blur-md">
      <div className="mx-auto max-w-5xl px-3 pt-2.5 pb-2 sm:px-4">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onBack}
            aria-label="Voltar ao Hub"
            className="rounded-xl border border-line bg-card p-2 text-muted transition hover:text-white"
          >
            <ArrowLeft size={16} />
          </button>
          <ClubCrest short={profile.clubShort} colors={profile.colors} size={36} />
          <div className="min-w-0 flex-1">
            <div className="truncate font-display text-lg leading-none tracking-wide text-gold">{profile.clubName}</div>
            <div className="truncate text-[11px] text-muted">
              {getDivision(division).short} · Temporada {season} · Rodada {Math.min(round, ROUNDS_PER_SEASON)}/{ROUNDS_PER_SEASON}
            </div>
          </div>
        </div>

        <div className="mt-2 grid grid-cols-12 gap-1.5 text-[11px] sm:grid-cols-6">
          <div className="col-span-6 rounded-xl border border-line bg-card px-2 py-1.5 sm:col-span-1">
            <div className="flex items-center gap-1 text-muted">
              <Landmark size={11} className="text-money" aria-hidden="true" /> Cofre do clube
            </div>
            <div
              className={`truncate font-bold tabular-nums ${res.clubVault < 0 ? 'text-crisis' : 'text-money'}`}
              title={formatMoney(res.clubVault)}
            >
              {formatCompactMoney(res.clubVault)}
            </div>
          </div>
          <div className="col-span-6 rounded-xl border border-line bg-card px-2 py-1.5 sm:col-span-1">
            <div className="flex items-center gap-1 text-muted">
              <PiggyBank size={11} className="text-gold" aria-hidden="true" /> Patrimônio
            </div>
            <div className="truncate font-bold text-gold tabular-nums" title={formatMoney(res.personalWealth)}>
              {formatCompactMoney(res.personalWealth)}
            </div>
          </div>
          <div className="col-span-3 rounded-xl border border-line bg-card px-2 py-1.5 sm:col-span-1">
            <div className="flex items-center gap-1 text-muted">
              <Zap size={11} className="text-vip" aria-hidden="true" /> Política
            </div>
            <div className="font-bold tabular-nums">{Math.round(res.politicalEnergy)}</div>
            <MiniBar value={res.politicalEnergy} max={res.maxPoliticalEnergy} accent="vip" />
          </div>
          <div
            className={`col-span-3 rounded-xl border bg-card px-2 py-1.5 sm:col-span-1 ${danger ? 'border-crisis/60' : 'border-line'}`}
          >
            <div className="flex items-center gap-1 text-muted">
              <Users size={11} className={danger ? 'text-crisis' : 'text-money'} aria-hidden="true" /> Aprov.
            </div>
            <div className={`font-bold tabular-nums ${danger ? 'text-crisis' : ''}`}>{Math.round(res.approval)}%</div>
            <MiniBar value={res.approval} accent={danger ? 'crisis' : 'money'} />
          </div>
          <div className="col-span-3 rounded-xl border border-line bg-card px-2 py-1.5 sm:col-span-1">
            <div className="flex items-center gap-1 text-muted">
              <Megaphone size={11} className="text-crisis" aria-hidden="true" /> Pressão
            </div>
            <div className="font-bold tabular-nums">{Math.round(res.mediaPressure)}%</div>
            <MiniBar value={res.mediaPressure} accent="crisis" />
          </div>
          <div
            className={`col-span-3 rounded-xl border bg-card px-2 py-1.5 sm:col-span-1 ${res.investigation >= 60 ? 'border-crisis/60' : 'border-line'}`}
            title="Investigação: 35% inquérito, 60% operação da PF, 80% STJD, 100% prisão"
          >
            <div className="flex items-center gap-1 text-muted">
              <Siren size={11} className="text-crisis" aria-hidden="true" /> PF
            </div>
            <div className={`font-bold tabular-nums ${res.investigation >= 60 ? 'text-crisis' : ''}`}>
              {Math.round(res.investigation)}%
            </div>
            <MiniBar value={res.investigation} accent={res.investigation >= 35 ? 'crisis' : 'gold'} />
          </div>
        </div>
        {danger ? (
          <div className="mt-2 rounded-xl border border-crisis/50 bg-crisis/10 px-3 py-1.5 text-center text-[11px] font-semibold text-crisis">
            Risco de impeachment: aprovação abaixo de {IMPEACHMENT_THRESHOLD}% derruba você do cargo.
          </div>
        ) : null}
      </div>
    </header>
  )
}
