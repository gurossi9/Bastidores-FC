import { Award, Flag, History, Lock, Trophy } from 'lucide-react'
import { CAREER_MILESTONES, NATIONAL_TEAM_CALLS, getCareerTier } from '../../../data/playerCareer'
import { careerTotals, nationalLevelIndex, seasonYear } from '../../../lib/playerCareerEngine'
import { usePlayerCareerStore } from '../../../stores/playerCareerStore'
import { Section } from '../../shared/ui'

export function HistoryTab() {
  const s = usePlayerCareerStore()
  if (!s.profile) return null
  const totals = careerTotals(s)
  const rows = s.currentSeason ? [...s.history, s.currentSeason] : s.history
  const nt = s.nationalTeam
  const ntIdx = nationalLevelIndex(nt.level)

  return (
    <div className="space-y-4">
      <Section title="Carreira" icon={<Trophy size={14} aria-hidden="true" />}>
        <div className="grid grid-cols-3 gap-2 text-center sm:grid-cols-5">
          {[
            ['Jogos', totals.matches],
            ['Gols', totals.goals],
            ['Assistências', totals.assists],
            ['Sem sofrer gol', totals.cleanSheets],
            ['Títulos', totals.trophies],
          ].map(([k, v]) => (
            <div key={String(k)} className="rounded-xl border border-white/5 bg-black/30 px-2 py-2">
              <div className="font-display text-2xl font-bold tabular-nums">{v}</div>
              <div className="text-[10px] text-muted">{k}</div>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Temporada a temporada" icon={<History size={14} aria-hidden="true" />}>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[520px] text-left text-xs">
            <thead className="text-[10px] tracking-widest text-muted uppercase">
              <tr>
                <th className="py-1.5 pr-2">Ano</th>
                <th className="pr-2">Clube</th>
                <th className="pr-2">Patamar</th>
                <th className="pr-2 text-right">J</th>
                <th className="pr-2 text-right">G</th>
                <th className="pr-2 text-right">A</th>
                <th className="pr-2 text-right">Nota</th>
                <th>Títulos</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={`${r.season}-${r.clubId}-${i}`} className="border-t border-white/5">
                  <td className="py-1.5 pr-2 tabular-nums">{seasonYear(r.season)}</td>
                  <td className="pr-2 font-semibold">{r.clubName}</td>
                  <td className="pr-2 text-muted">{getCareerTier(r.tier).short}</td>
                  <td className="pr-2 text-right tabular-nums">{r.matches}</td>
                  <td className="pr-2 text-right tabular-nums">{r.goals}</td>
                  <td className="pr-2 text-right tabular-nums">{r.assists}</td>
                  <td className="pr-2 text-right tabular-nums">{r.matches > 0 ? (r.ratingSum / r.matches).toFixed(2) : '–'}</td>
                  <td className="text-gold">{r.trophies.join(', ')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section title="Seleção Brasileira" icon={<Flag size={14} aria-hidden="true" />}>
        <p className="text-sm">
          {nt.caps > 0 ? (
            <>
              {nt.caps} jogo(s) e {nt.goals} gol(s) pela Seleção. Último torneio: {nt.tournaments[nt.tournaments.length - 1] ?? '–'}.
            </>
          ) : (
            <span className="text-muted">Ainda não convocado. A comissão técnica olha idade, overall, fama, nota média e o nível do clube.</span>
          )}
        </p>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
          {NATIONAL_TEAM_CALLS.map((c, i) => (
            <li key={c.level} className={`rounded-xl border px-3 py-2 text-xs ${ntIdx >= i ? 'border-gold/50 bg-gold/10' : 'border-white/5 bg-black/30'}`}>
              <div className="font-semibold">{c.name}</div>
              <div className="text-muted">
                Até {c.maxAge} anos · overall {c.minOverall}+ · fama {c.minFame}+ · nota {c.minAvgRating.toFixed(1)}+ · clube de {getCareerTier(c.minTier).short} ou acima
              </div>
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Marcos" icon={<Award size={14} aria-hidden="true" />} action={<span className="text-[11px] text-muted">{s.milestones.length}/{CAREER_MILESTONES.length}</span>}>
        <ul className="grid gap-2 sm:grid-cols-2">
          {CAREER_MILESTONES.map((m) => {
            const done = s.milestones.includes(m.id)
            return (
              <li key={m.id} className={`flex items-start gap-2 rounded-xl border p-2.5 ${done ? 'border-gold/50 bg-gold/10' : 'border-line bg-bg/40 opacity-70'}`}>
                {done ? <Trophy size={15} className="mt-0.5 shrink-0 text-gold" aria-hidden="true" /> : <Lock size={15} className="mt-0.5 shrink-0 text-muted" aria-hidden="true" />}
                <div>
                  <div className={`text-sm font-semibold ${done ? 'text-gold' : ''}`}>{m.name}</div>
                  <div className="text-xs text-muted">{m.description}</div>
                </div>
              </li>
            )
          })}
        </ul>
      </Section>
    </div>
  )
}
