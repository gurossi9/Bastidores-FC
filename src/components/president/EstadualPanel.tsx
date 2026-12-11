import { Medal } from 'lucide-react'
import { sortTable, USER_CLUB_ID } from '../../lib/presidentEngine'
import { usePresidentStore } from '../../stores/presidentStore'
import type { KnockoutTie } from '../../types/president'
import { Section } from '../shared/ui'
import { ClubCrest, RivalBadge } from './ClubCrest'

/** Tabela da fase de grupos e chave do mata-mata do Estadual. */
export function EstadualPanel() {
  const estadual = usePresidentStore((s) => s.estadual)
  const phase = usePresidentStore((s) => s.phase)
  const profile = usePresidentStore((s) => s.profile)
  if (!estadual || !profile) return null

  const badge = (id: string, size = 20) => {
    if (id === USER_CLUB_ID) return <ClubCrest short={profile.clubShort} colors={profile.colors} size={size} />
    const c = estadual.clubs.find((x) => x.id === id)
    return c ? <RivalBadge short={c.short} color={c.color} colors={c.colors} size={size} /> : null
  }
  const name = (id: string | null) =>
    !id ? 'A definir' : id === USER_CLUB_ID ? profile.clubName : (estadual.clubs.find((x) => x.id === id)?.name ?? id)
  const sorted = sortTable(estadual.table)
  const status =
    estadual.stage === 'encerrado'
      ? `Campeão: ${name(estadual.champion)}`
      : estadual.stage === 'grupos'
        ? `Fase de grupos · ${Math.min(estadual.matchday, sorted.length - 1)}ª de ${sorted.length - 1} datas · G4 vai à semi`
        : estadual.stage === 'semi'
          ? 'Semifinais em jogo único'
          : 'Final em jogo único'

  const Tie = ({ t }: { t: KnockoutTie }) => {
    const row = (id: string, goals: number | null) => (
      <div className={`flex items-center gap-1.5 ${t.winner && t.winner !== id ? 'opacity-50' : ''}`}>
        {badge(id, 18)}
        <span className={`min-w-0 flex-1 truncate ${id === USER_CLUB_ID ? 'font-semibold text-gold' : ''}`}>{name(id)}</span>
        <span className="font-display tabular-nums">{goals ?? '–'}</span>
      </div>
    )
    return (
      <div className="space-y-1 rounded-xl border border-line bg-black/30 p-2 text-xs">
        {row(t.home, t.homeGoals)}
        {row(t.away, t.awayGoals)}
        {t.penalties ? <div className="text-[10px] text-muted">decidido nos pênaltis</div> : null}
      </div>
    )
  }

  const semis = estadual.knockout.filter((t) => t.stage === 'semi')
  const final = estadual.knockout.find((t) => t.stage === 'final')

  return (
    <Section title={estadual.name} icon={<Medal size={14} className="text-gold" aria-hidden="true" />}>
      <p className={`mb-2 text-[11px] ${phase === 'estadual' ? 'text-gold' : 'text-muted'}`}>{status}</p>
      <div className="overflow-x-auto">
        <table className="w-full text-xs">
          <thead>
            <tr className="text-[10px] text-muted uppercase">
              <th className="py-1 text-left">#</th>
              <th className="py-1 text-left">Clube</th>
              <th className="px-1.5 py-1 text-right">P</th>
              <th className="px-1.5 py-1 text-right">J</th>
              <th className="px-1.5 py-1 text-right">SG</th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((row, i) => (
              <tr
                key={row.clubId}
                className={`border-t border-line ${row.clubId === USER_CLUB_ID ? 'bg-gold/10 font-semibold' : ''}`}
              >
                <td className={`border-l-2 py-1.5 pl-1.5 tabular-nums ${i < 4 ? 'border-l-money' : 'border-l-transparent'}`}>{i + 1}</td>
                <td className="py-1.5">
                  <span className="flex items-center gap-1.5">
                    {badge(row.clubId)}
                    <span className="truncate">{name(row.clubId)}</span>
                  </span>
                </td>
                <td className="px-1.5 py-1.5 text-right font-semibold tabular-nums">{row.points}</td>
                <td className="px-1.5 py-1.5 text-right tabular-nums">{row.played}</td>
                <td className="px-1.5 py-1.5 text-right tabular-nums">{row.goalsFor - row.goalsAgainst}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {semis.length ? (
        <div className="mt-3 grid grid-cols-[1fr_1fr] gap-2">
          <div className="space-y-2">
            <div className="text-[10px] font-semibold tracking-widest text-muted uppercase">Semifinais</div>
            {semis.map((t, i) => (
              <Tie key={i} t={t} />
            ))}
          </div>
          <div className="space-y-2">
            <div className="text-[10px] font-semibold tracking-widest text-muted uppercase">Final</div>
            {final ? <Tie t={final} /> : <div className="rounded-xl border border-dashed border-line p-3 text-[11px] text-muted">A definir</div>}
            {estadual.champion ? (
              <div className="rounded-xl border border-gold/50 bg-gold/10 p-2 text-center text-xs font-semibold text-gold">
                🏆 {name(estadual.champion)}
              </div>
            ) : null}
          </div>
        </div>
      ) : null}
    </Section>
  )
}
