import { Flame, Handshake, Mic2, Shield, Swords, Users } from 'lucide-react'
import { ULTRAS_CHANTS, ULTRAS_WINGS, getLeaderStyle, getUltrasChant, getUltrasRank, getUltrasSanction, getUltrasWing, wingUpgradeCost } from '../../../data/ultras'
import { formatMoney } from '../../../lib/format'
import { STATUS_LABELS } from '../../../lib/ultrasEngine'
import { useUltrasStore } from '../../../stores/ultrasStore'
import type { UltrasStatusKey } from '../../../types/ultras'
import { ActionButton, Pill, Section } from '../../shared/ui'
import { StatBar } from '../../ui/StatBar'
import { RealClubTag, formatMembers, runUltras } from '../shared'

const BARS: UltrasStatusKey[] = ['respeito', 'festa', 'organizacao', 'unidade', 'relacaoDiretoria', 'relacaoAutoridades', 'imagemPublica']

export function GroupTab() {
  const s = useUltrasStore()
  if (!s.group || !s.leader) return null
  const rank = getUltrasRank(s.rank)
  const next = rank.next ? getUltrasRank(rank.next) : null
  const style = getLeaderStyle(s.leader.style)
  const freeWings = ULTRAS_WINGS.filter((w) => !s.wings.some((x) => x.id === w.id))

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <div className="space-y-4">
        <Section title="A organizada" icon={<Users size={14} aria-hidden="true" />}>
          <p className="text-sm text-zinc-300">“{s.group.motto}”</p>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px] text-muted">
            <Pill accent="crisis">{rank.name}</Pill>
            <Pill>{formatMembers(s.members)} membros</Pill>
            <Pill>Mensalidade {formatMoney(rank.monthlyFee)}</Pill>
            <Pill>
              {s.wings.length}/{rank.maxWings} alas
            </Pill>
          </div>
          <p className="mt-2 text-[12px] text-muted">
            Líder: {s.leader.name} ({s.leader.nickname}), estilo {style.name.toLowerCase()}. {style.perk}
          </p>
          {next ? (
            <p className="mt-2 rounded-xl border border-white/5 bg-black/30 px-3 py-2 text-[12px] text-zinc-300">
              Próximo patamar, {next.name}: {formatMembers(next.minMembers)} membros e respeito {next.minRespect}.
            </p>
          ) : null}
        </Section>
        <Section title="Medidores" icon={<Shield size={14} aria-hidden="true" />}>
          <div className="space-y-2">
            {BARS.map((k) => (
              <StatBar key={k} value={s.status[k]} accent={k === 'respeito' || k === 'festa' ? 'gold' : 'vip'} dangerBelow={20} label={STATUS_LABELS[k]} display={String(Math.round(s.status[k]))} />
            ))}
            <StatBar value={s.status.calor} accent="crisis" dangerAt={40} label={STATUS_LABELS.calor} display={String(Math.round(s.status.calor))} />
          </div>
          {s.sanctions.length > 0 ? (
            <div className="mt-3 space-y-1.5">
              {s.sanctions.map((x) => {
                const def = getUltrasSanction(x.id)
                return (
                  <div key={x.id} className="rounded-xl border border-crisis/40 bg-crisis/10 px-3 py-2 text-[12px]">
                    <div className="flex items-center gap-1.5 font-semibold text-crisis">
                      <Flame size={12} aria-hidden="true" /> {def.name} · {x.weeksLeft} semana(s)
                    </div>
                    <div className="text-muted">{def.description}</div>
                  </div>
                )
              })}
            </div>
          ) : (
            <p className="mt-3 text-[11px] text-muted">Sem sanção. Acima de 40 de calor vem advertência; o calor cai um pouco toda semana.</p>
          )}
        </Section>
      </div>

      <div className="space-y-4">
        <Section title="Alas" icon={<Handshake size={14} aria-hidden="true" />}>
          <div className="space-y-2">
            {s.wings.map((w) => {
              const def = getUltrasWing(w.id)
              const cost = wingUpgradeCost(w.id, w.level)
              return (
                <div key={w.id} className="rounded-2xl border border-white/5 bg-black/30 p-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-sm font-semibold">
                      {def.name} <span className="text-[11px] text-gold">nível {w.level}/{def.maxLevel}</span>
                    </div>
                    <ActionButton accent="crisis" size="sm" disabled={w.level >= def.maxLevel || s.cash < cost} onClick={() => runUltras((x) => x.upgradeWing(w.id), def.name)}>
                      {w.level >= def.maxLevel ? 'Máximo' : `Subir · ${formatMoney(cost)}`}
                    </ActionButton>
                  </div>
                  <div className="mt-0.5 text-[11px] text-muted">
                    Coordenador: {w.leaderName} · humor {Math.round(w.mood)}
                    {w.mood < 25 ? ' · ameaça rachar' : ''}
                  </div>
                </div>
              )
            })}
            {freeWings.map((w) => {
              const block = s.wings.length >= rank.maxWings ? 'Limite de alas do patamar' : s.members < w.minMembers ? `${formatMembers(w.minMembers)} membros` : s.cash < w.foundCost ? 'Sem caixa' : null
              return (
                <div key={w.id} className="flex items-center justify-between gap-2 rounded-2xl border border-dashed border-white/10 p-3">
                  <div className="min-w-0 text-sm">
                    <div className="font-semibold">{w.name}</div>
                    <div className="text-[11px] text-muted">{w.description}</div>
                    {block ? <div className="text-[10px] text-zinc-500">{block}</div> : null}
                  </div>
                  <ActionButton accent="crisis" variant="outline" size="sm" disabled={block !== null} onClick={() => runUltras((x) => x.foundWing(w.id), w.name)}>
                    Fundar · {formatMoney(w.foundCost)}
                  </ActionButton>
                </div>
              )
            })}
          </div>
        </Section>

        <Section title="Cantos" icon={<Mic2 size={14} aria-hidden="true" />}>
          {s.rehearsing ? <p className="mb-2 text-[12px] text-gold">Ensaiando “{getUltrasChant(s.rehearsing.chantId)?.name}”: {s.rehearsing.weeksLeft} semana(s) para pegar.</p> : null}
          <div className="space-y-2">
            {ULTRAS_CHANTS.map((c) => {
              const known = s.chants.includes(c.id)
              return (
                <div key={c.id} className="rounded-2xl border border-white/5 bg-black/30 p-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-sm font-semibold">
                      {c.name} <span className="text-[11px] text-money">+{c.festaBonus} festa por jogo</span>
                    </div>
                    {known ? (
                      <Pill accent="money">Na ponta da língua</Pill>
                    ) : (
                      <ActionButton accent="crisis" size="sm" disabled={s.rehearsing !== null} onClick={() => runUltras((x) => x.rehearseChant(c.id), c.name)}>
                        Ensaiar · {c.rehearsalWeeks} sem.
                      </ActionButton>
                    )}
                  </div>
                  <div className="mt-0.5 text-[11px] text-muted italic">“{c.lyric}”</div>
                </div>
              )
            })}
          </div>
        </Section>

        <Section title="Rivais" icon={<Swords size={14} aria-hidden="true" />}>
          <ul className="space-y-2">
            {s.rivals.slice(0, 5).map((r) => (
              <li key={r.id} className="rounded-2xl border border-white/5 bg-black/30 p-3">
                <div className="flex items-center justify-between gap-2 text-sm">
                  <span className="min-w-0 truncate font-semibold">{r.name}</span>
                  {r.derbyName ? <Pill accent="gold">{r.derbyName}</Pill> : null}
                </div>
                <div className="mt-0.5 text-[11px] text-muted">
                  Organizada fictícia ligada ao <RealClubTag clubId={r.clubId} size={16} />
                </div>
                <StatBar className="mt-2" value={r.tension} accent="crisis" dangerAt={70} label="Tensão" display={String(Math.round(r.tension))} />
              </li>
            ))}
            {s.rivals.length === 0 ? <li className="text-sm text-muted">Sem rivais cadastrados para este clube.</li> : null}
          </ul>
        </Section>
      </div>
    </div>
  )
}
