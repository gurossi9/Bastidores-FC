import { BarChart3, Medal, Newspaper } from 'lucide-react'
import { useState } from 'react'
import { ULTRAS_MILESTONES, getUltrasRank } from '../../../data/ultras'
import { milestoneValue, seasonYear } from '../../../lib/ultrasEngine'
import { useUltrasStore } from '../../../stores/ultrasStore'
import { ActionButton, EmptyState, Pill, Section } from '../../shared/ui'
import { MiniBar } from '../../shared/ui'
import { ConfirmModal } from '../../shared/ConfirmModal'
import { RealClubTag, formatMembers, runUltras } from '../shared'

export function HistoryTab() {
  const s = useUltrasStore()
  const [confirm, setConfirm] = useState(false)
  if (!s.group || !s.leader) return null
  const season = s.currentSeason

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <div className="space-y-4">
        <Section title="Temporadas" icon={<BarChart3 size={14} aria-hidden="true" />}>
          {season ? (
            <div className="rounded-2xl border border-crisis/30 bg-crisis/5 p-3 text-sm">
              <div className="font-semibold">Temporada {seasonYear(season.season)} (atual)</div>
              <div className="text-[12px] text-muted">
                {season.homeMatches} jogos em casa · {season.awayMatches} fora · {season.caravans} caravana(s) · {season.festas} festa(s) · {season.sanctions} sanção(ões)
              </div>
              <div className="mt-1 text-[12px] text-zinc-300">{s.teamGames > 0 ? `Time: ${s.teamPoints} pontos em ${s.teamGames} jogos.` : 'O campeonato ainda não começou.'}</div>
            </div>
          ) : null}
          {s.history.length === 0 ? (
            <div className="mt-3">
              <EmptyState icon={<BarChart3 size={20} aria-hidden="true" />} title="Nenhuma temporada fechada" text="Ao fim das 44 semanas o ano entra aqui, com o resumo da campanha." />
            </div>
          ) : (
            <ul className="mt-3 space-y-2">
              {[...s.history].reverse().map((h) => (
                <li key={h.season} className="rounded-2xl border border-white/5 bg-black/30 p-3 text-sm">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold">Temporada {seasonYear(h.season)}</span>
                    <Pill>{getUltrasRank(h.rank).name}</Pill>
                  </div>
                  <div className="mt-0.5 text-[11px] text-muted">
                    <RealClubTag clubId={h.clubId} size={16} /> · {h.teamCampaign}
                  </div>
                  <div className="mt-0.5 text-[11px] text-zinc-400">
                    {formatMembers(h.membersEnd)} membros · {h.caravans} caravana(s) ({formatMembers(h.caravanKm)} km) · {h.festas} festa(s), melhor nota {h.bestFestaScore.toFixed(1)} · {h.sanctions} sanção(ões)
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Section>
        <Section title="Notícias da arquibancada" icon={<Newspaper size={14} aria-hidden="true" />}>
          {s.news.length === 0 ? (
            <p className="text-sm text-muted">Sem notícias ainda.</p>
          ) : (
            <ul className="space-y-1.5 text-[13px]">
              {s.news.slice(0, 14).map((n) => (
                <li key={n.id} className={`rounded-xl border px-3 py-1.5 ${n.tone === 'good' ? 'border-money/20 text-zinc-200' : n.tone === 'bad' ? 'border-crisis/30 text-zinc-200' : 'border-white/5 text-zinc-300'}`}>
                  <span className="mr-2 text-[10px] text-muted">T{n.season} · S{n.week}</span>
                  {n.text}
                </li>
              ))}
            </ul>
          )}
        </Section>
      </div>

      <div className="space-y-4">
        <Section title="Marcos" icon={<Medal size={14} aria-hidden="true" />} action={<Pill accent="gold">{s.milestones.length}/{ULTRAS_MILESTONES.length}</Pill>}>
          <ul className="space-y-2">
            {ULTRAS_MILESTONES.map((m) => {
              const done = s.milestones.includes(m.id)
              const value = Math.min(m.target, milestoneValue(s, m.metric))
              return (
                <li key={m.id} className={`rounded-2xl border p-3 ${done ? 'border-gold/40 bg-gold/5' : 'border-white/5 bg-black/30'}`}>
                  <div className="flex items-center justify-between gap-2 text-sm">
                    <span className="font-semibold">{m.name}</span>
                    {done ? <Pill accent="gold">Conquistado</Pill> : <span className="text-[11px] text-muted tabular-nums">{Math.round(value).toLocaleString('pt-BR')}/{m.target.toLocaleString('pt-BR')}</span>}
                  </div>
                  <div className="text-[11px] text-muted">{m.description}</div>
                  {!done ? <div className="mt-1.5"><MiniBar value={value} max={m.target} accent="gold" /></div> : null}
                </li>
              )
            })}
          </ul>
        </Section>
        {!s.retired ? (
          <Section title="Passar a faixa">
            <p className="text-sm text-muted">Quando chegar a hora, passe a liderança para a nova geração. A organizada segue sem você e o modo termina (você pode fundar outra depois).</p>
            <ActionButton className="mt-3" accent="crisis" variant="outline" onClick={() => setConfirm(true)}>
              Passar a liderança
            </ActionButton>
            <ConfirmModal
              open={confirm}
              title="Passar a liderança?"
              body="A organizada continua existindo, mas você deixa de comandar. Não dá para voltar atrás nesta organizada."
              confirmLabel="Passar a faixa"
              onConfirm={() => {
                runUltras((x) => x.passLeadership(), 'Despedida')
                setConfirm(false)
              }}
              onClose={() => setConfirm(false)}
            />
          </Section>
        ) : null}
      </div>
    </div>
  )
}
