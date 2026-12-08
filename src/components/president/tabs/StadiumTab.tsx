import { BadgeDollarSign, Building, Dumbbell, IdCard, Lock } from 'lucide-react'
import { DIVISIONS, getDivision } from '../../../data/president/divisions'
import { MEMBERSHIP_LEVELS, SPONSOR_OFFERS, STADIUM_LEVELS, TRAINING_CENTER_LEVELS } from '../../../data/president/infrastructure'
import { formatCompactMoney } from '../../../lib/format'
import { membersCount, membershipRevenuePerRound } from '../../../lib/presidentEngine'
import { usePresidentStore } from '../../../stores/presidentStore'
import { notify } from '../../../stores/toastStore'
import { ActionButton, MiniBar, Pill, Section } from '../../shared/ui'
import { at } from '../../../lib/safe'

function LevelTrack({ current, total }: { current: number; total: number }) {
  return (
    <div className="flex gap-1" aria-label={`Nível ${current + 1} de ${total}`}>
      {Array.from({ length: total }, (_, i) => (
        <span key={i} className={`h-1.5 flex-1 rounded-full ${i <= current ? 'bg-gold' : 'bg-line'}`} />
      ))}
    </div>
  )
}

export function StadiumTab() {
  const res = usePresidentStore((s) => s.resources)
  const stadiumLevel = usePresidentStore((s) => s.stadiumLevel)
  const ctLevel = usePresidentStore((s) => s.ctLevel)
  const membershipLevel = usePresidentStore((s) => s.membershipLevel)
  const fanBase = usePresidentStore((s) => s.fanBase)
  const sponsorId = usePresidentStore((s) => s.sponsorId)
  const sponsorRoundsLeft = usePresidentStore((s) => s.sponsorRoundsLeft)
  const division = usePresidentStore((s) => s.division)
  const profile = usePresidentStore((s) => s.profile)
  const st = usePresidentStore.getState
  const tier = getDivision(division).tier

  const stadium = at(STADIUM_LEVELS, stadiumLevel)
  const nextStadium = STADIUM_LEVELS[stadiumLevel + 1]
  const ct = at(TRAINING_CENTER_LEVELS, ctLevel)
  const nextCt = TRAINING_CENTER_LEVELS[ctLevel + 1]
  const membership = at(MEMBERSHIP_LEVELS, membershipLevel)
  const nextMembership = MEMBERSHIP_LEVELS[membershipLevel + 1]
  const activeSponsor = sponsorId && sponsorRoundsLeft > 0 ? SPONSOR_OFFERS.find((o) => o.id === sponsorId) : undefined

  return (
    <div className="space-y-4">
      <div className="grid gap-4 md:grid-cols-3">
        <Section title="Estádio" icon={<Building size={14} className="text-gold" aria-hidden="true" />}>
          {profile?.stadiumName ? (
            <div className="mb-1 text-[11px] font-semibold tracking-widest text-gold uppercase">
              {profile.stadiumName}
              {profile.city ? ` · ${profile.city}/${profile.state ?? ''}` : ''}
            </div>
          ) : null}
          <div className="font-semibold">{stadium.name}</div>
          <div className="mt-1 text-xs text-muted">
            {stadium.capacity.toLocaleString('pt-BR')} lugares · manutenção {formatCompactMoney(stadium.maintenance)}/rod.
          </div>
          <div className="mt-3">
            <LevelTrack current={stadiumLevel} total={STADIUM_LEVELS.length} />
          </div>
          {nextStadium ? (
            <>
              <p className="mt-3 text-xs text-zinc-300">
                Próxima obra: <strong>{nextStadium.name}</strong> ({nextStadium.capacity.toLocaleString('pt-BR')} lugares).
              </p>
              <ActionButton
                accent="gold"
                className="mt-2 w-full"
                disabled={res.clubVault < nextStadium.cost}
                onClick={() => notify(st().upgradeStadium())}
              >
                Iniciar obra · {formatCompactMoney(nextStadium.cost)}
              </ActionButton>
            </>
          ) : (
            <p className="mt-3 text-xs text-money">Arena no padrão máximo.</p>
          )}
        </Section>

        <Section title="Centro de treinamento" icon={<Dumbbell size={14} className="text-vip" aria-hidden="true" />}>
          <div className="font-semibold">{ct.name}</div>
          <div className="mt-1 text-xs text-muted">
            Evolução {Math.round(ct.growthChance * 100)}% por rodada (até 27 anos) · moral {ct.moraleBonus >= 0 ? '+' : ''}
            {ct.moraleBonus}
          </div>
          <div className="mt-3">
            <LevelTrack current={ctLevel} total={TRAINING_CENTER_LEVELS.length} />
          </div>
          {nextCt ? (
            <>
              <p className="mt-3 text-xs text-zinc-300">
                Próximo: <strong>{nextCt.name}</strong> ({Math.round(nextCt.growthChance * 100)}% de evolução).
              </p>
              <ActionButton
                accent="vip"
                className="mt-2 w-full"
                disabled={res.clubVault < nextCt.cost}
                onClick={() => notify(st().upgradeCT())}
              >
                Construir · {formatCompactMoney(nextCt.cost)}
              </ActionButton>
            </>
          ) : (
            <p className="mt-3 text-xs text-money">CT de excelência mundial.</p>
          )}
        </Section>

        <Section title="Sócio-torcedor" icon={<IdCard size={14} className="text-money" aria-hidden="true" />}>
          <div className="font-semibold">{membership.name}</div>
          <div className="mt-1 text-xs text-muted">
            {membersCount(fanBase, membershipLevel, res.approval).toLocaleString('pt-BR')} sócios ·{' '}
            {formatCompactMoney(membershipRevenuePerRound(fanBase, membershipLevel, res.approval))}/rod.
          </div>
          <div className="mt-3">
            <LevelTrack current={membershipLevel} total={MEMBERSHIP_LEVELS.length} />
          </div>
          {nextMembership ? (
            <>
              <p className="mt-3 text-xs text-zinc-300">
                Próximo: <strong>{nextMembership.name}</strong> (R$ {nextMembership.monthlyFee}/mês).
              </p>
              <ActionButton
                className="mt-2 w-full"
                disabled={res.clubVault < nextMembership.cost}
                onClick={() => notify(st().upgradeMembership())}
              >
                Lançar · {formatCompactMoney(nextMembership.cost)}
              </ActionButton>
            </>
          ) : (
            <p className="mt-3 text-xs text-money">Programa no topo do país.</p>
          )}
        </Section>
      </div>

      <Section title="Patrocínio master" icon={<BadgeDollarSign size={14} className="text-money" aria-hidden="true" />}>
        {activeSponsor ? (
          <div className="mb-3 rounded-2xl border border-money/40 bg-money/5 p-3">
            <div className="font-semibold">{activeSponsor.name}</div>
            <div className="mt-1 text-xs text-muted">
              {formatCompactMoney(activeSponsor.perRound)}/rodada · {sponsorRoundsLeft} rodadas restantes
            </div>
            <div className="mt-2">
              <MiniBar value={sponsorRoundsLeft} max={activeSponsor.rounds} accent="money" />
            </div>
          </div>
        ) : (
          <p className="mb-3 text-xs text-muted">Camisa sem patrocinador. Feche um contrato para receber por rodada.</p>
        )}
        <ul className="grid gap-2 sm:grid-cols-2">
          {SPONSOR_OFFERS.map((o) => {
            const locked = tier > o.minTier
            const lowApproval = res.approval < o.minApproval
            return (
              <li key={o.id} className={`rounded-2xl border border-line bg-bg/40 p-3 ${locked ? 'opacity-55' : ''}`}>
                <div className="text-sm font-semibold">{o.name}</div>
                <div className="mt-1 flex flex-wrap gap-1">
                  <Pill accent="money">{formatCompactMoney(o.perRound)}/rod.</Pill>
                  <Pill accent="gold">Luvas {formatCompactMoney(o.signingBonus)}</Pill>
                  {o.minApproval > 0 ? <Pill>Exige {o.minApproval}% aprov.</Pill> : null}
                  {o.pressure > 0 ? <Pill accent="crisis">Pressão +{o.pressure}</Pill> : null}
                </div>
                <ActionButton
                  size="sm"
                  className="mt-2 w-full"
                  variant="outline"
                  disabled={locked || lowApproval || Boolean(activeSponsor)}
                  onClick={() => notify(st().signSponsor(o.id))}
                >
                  {locked ? (
                    <>
                      <Lock size={11} aria-hidden="true" /> {DIVISIONS.find((d) => d.tier === o.minTier)?.short}
                    </>
                  ) : activeSponsor ? (
                    'Contrato em vigor'
                  ) : lowApproval ? (
                    'Aprovação baixa'
                  ) : (
                    'Assinar'
                  )}
                </ActionButton>
              </li>
            )
          })}
        </ul>
      </Section>
    </div>
  )
}
