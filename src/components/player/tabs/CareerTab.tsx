import { Activity, CalendarDays, Cross, Newspaper, Play, Shirt, Trophy, Users } from 'lucide-react'
import { CAREER_ROLE_LABELS, getCareerTier, nextCareerTier } from '../../../data/playerCareer/tiers'
import { careerTeammates } from '../../../data/playerCareer/clubs'
import { formatMoney } from '../../../lib/format'
import { MAX_AGENDA, avgRating, currentClubOf, isWindowWeek, overallOf } from '../../../lib/playerCareerEngine'
import { usePlayerCareerStore } from '../../../stores/playerCareerStore'
import { ActionButton, Pill, Section } from '../../shared/ui'
import { PlayerCard } from '../../ui/PlayerCard'
import { StatBar } from '../../ui/StatBar'
import { CareerClubBadge, CareerClubTag, STATUS_LABELS, runCareer } from '../shared'
import type { CareerStatus } from '../../../types/playerCareer'

const BARS: (keyof CareerStatus)[] = ['condicao', 'disciplina', 'relacaoTecnico', 'relacaoElenco', 'relacaoTorcida']

export function CareerTab() {
  const s = usePlayerCareerStore()
  if (!s.profile) return null
  const club = currentClubOf(s)
  const tier = getCareerTier(s.tier)
  const next = nextCareerTier(s.tier)
  const ovr = overallOf(s)
  const avg = avgRating(s.currentSeason)
  const window = isWindowWeek(s.tier, s.week)
  const teammates = club ? careerTeammates(club).slice(0, 8) : []
  const m = s.lastMatch

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,260px)_1fr]">
      <div className="space-y-4">
        <div className="flex justify-center">
          <PlayerCard
            player={{
              id: 'protagonista',
              nickname: s.profile.nickname,
              position: s.profile.position,
              overall: ovr,
              age: s.profile.age,
              form: m ? Math.min(10, Math.max(1, m.rating)) : 6.5,
              personality: s.profile.personality,
              potential: s.potential,
              morale: s.status.moral,
            }}
            club={club ? <CareerClubBadge club={club} size={26} /> : undefined}
            tag={s.contract ? { label: 'Salário', value: formatMoney(s.contract.salary) } : { label: 'Origem', value: 'Várzea' }}
            status={s.injury ? <Pill accent="crisis">Lesionado</Pill> : null}
          />
        </div>
        <Section title="Situação" icon={<Activity size={14} aria-hidden="true" />}>
          <div className="space-y-2">
            {BARS.map((k) => (
              <StatBar key={k} value={s.status[k]} accent={k === 'condicao' ? 'money' : 'vip'} dangerBelow={30} label={STATUS_LABELS[k]} display={String(Math.round(s.status[k]))} />
            ))}
          </div>
        </Section>
      </div>

      <div className="space-y-4">
        <Section
          title="Semana"
          icon={<CalendarDays size={14} aria-hidden="true" />}
          action={window ? <Pill accent="money">Janela aberta</Pill> : <Pill>Janela fechada</Pill>}
        >
          {s.retired ? (
            <p className="text-sm text-muted">Carreira encerrada. Veja o resumo no Histórico ou comece uma nova carreira.</p>
          ) : (
            <>
              <div className="flex flex-wrap items-center gap-2 text-sm">
                {club ? <CareerClubTag club={club} /> : <span className="text-muted">Sem clube: treinando por conta</span>}
                {s.contract ? <Pill accent="vip">{CAREER_ROLE_LABELS[s.contract.role]}</Pill> : null}
                {s.contract?.loanFrom ? <Pill accent="gold">Emprestado pelo {s.contract.loanFrom.name}</Pill> : null}
              </div>
              <p className="mt-2 text-xs text-muted">
                Agenda: {s.weekDone.length}/{MAX_AGENDA} compromissos. Treine, descanse ou saia na aba Treino e depois jogue a semana.
                {next ? ` Overall ${tier.scoutedAtOverall}+ chama a atenção de ${next.short}.` : ''}
              </p>
              {s.injury ? (
                <div className="mt-3 flex items-center gap-2 rounded-xl border border-crisis/40 bg-crisis/10 px-3 py-2 text-sm text-crisis">
                  <Cross size={14} aria-hidden="true" /> {s.injury.name}: {s.injury.weeksLeft} semana(s) de departamento médico.
                </div>
              ) : null}
              <ActionButton
                accent="vip"
                className="mt-3 w-full py-3 font-display text-lg tracking-widest uppercase"
                disabled={Boolean(s.pendingEvent)}
                onClick={() => runCareer((st) => st.playWeek(), `Semana ${s.week}`)}
              >
                <Play size={18} aria-hidden="true" /> Jogar a semana
              </ActionButton>
              {s.pendingEvent ? <p className="mt-2 text-center text-xs text-gold">Tem uma situação esperando sua decisão.</p> : null}
            </>
          )}
        </Section>

        {m ? (
          <Section title="Último jogo" icon={<Shirt size={14} aria-hidden="true" />}>
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="text-[11px] tracking-widest text-muted uppercase">
                  {m.competition} · {m.home ? 'em casa' : 'fora'}
                  {m.derbyName ? ` · ${m.derbyName}` : ''}
                </div>
                <div className="mt-1 flex items-center gap-2">
                  <span className="font-display text-3xl font-bold tabular-nums">
                    {m.goalsFor} x {m.goalsAgainst}
                  </span>
                  <CareerClubTag club={m.opponent} />
                </div>
                <p className="mt-1 text-sm text-zinc-300">{m.highlight}</p>
              </div>
              <div className={`shrink-0 rounded-2xl border px-3 py-2 text-center ${m.rating >= 7 ? 'border-money/50 text-money' : m.rating < 6 ? 'border-crisis/50 text-crisis' : 'border-line'}`}>
                <div className="font-display text-3xl leading-none font-bold tabular-nums">{m.rating.toFixed(1)}</div>
                <div className="text-[10px] text-muted">{m.minutes} min</div>
              </div>
            </div>
          </Section>
        ) : null}

        <Section title="Temporada" icon={<Trophy size={14} aria-hidden="true" />}>
          <div className="grid grid-cols-3 gap-2 text-center sm:grid-cols-6">
            {[
              ['Jogos', s.currentSeason?.matches ?? 0],
              ['Gols', s.currentSeason?.goals ?? 0],
              ['Assist.', s.currentSeason?.assists ?? 0],
              ['Sem sofrer', s.currentSeason?.cleanSheets ?? 0],
              ['Nota', avg > 0 ? avg.toFixed(2) : '–'],
              ['Cartões', `${s.currentSeason?.yellowCards ?? 0}/${s.currentSeason?.redCards ?? 0}`],
            ].map(([label, value]) => (
              <div key={String(label)} className="rounded-xl border border-white/5 bg-black/30 px-2 py-2">
                <div className="font-display text-xl font-bold tabular-nums">{value}</div>
                <div className="text-[10px] text-muted">{label}</div>
              </div>
            ))}
          </div>
        </Section>

        {teammates.length > 0 ? (
          <Section title="Companheiros de elenco" icon={<Users size={14} aria-hidden="true" />}>
            <ul className="flex flex-wrap gap-1.5">
              {teammates.map((p) => (
                <li key={p.id} className="rounded-lg border border-white/5 bg-black/30 px-2 py-1 text-xs">
                  <span className="font-semibold">{p.name}</span> <span className="text-muted">{p.position} · {p.overall}</span>
                </li>
              ))}
            </ul>
            <p className="mt-2 text-[10px] text-muted">Elenco real 2026 (estimativas de overall). Companheiros reais só aparecem em situações esportivas.</p>
          </Section>
        ) : null}

        <Section title="Plantão da carreira" icon={<Newspaper size={14} aria-hidden="true" />}>
          <ul className="space-y-1.5">
            {s.news.slice(0, 12).map((n) => (
              <li key={n.id} className="flex gap-2 text-sm">
                <span className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${n.tone === 'good' ? 'bg-money' : n.tone === 'bad' ? 'bg-crisis' : 'bg-zinc-500'}`} aria-hidden="true" />
                <span className="text-zinc-300">
                  <span className="text-[10px] text-muted tabular-nums">S{n.week} · </span>
                  {n.text}
                </span>
              </li>
            ))}
          </ul>
        </Section>
      </div>
    </div>
  )
}
