import { Gavel, Handshake, Trophy } from 'lucide-react'
import { getDivision } from '../../data/president/divisions'
import { formatMoney } from '../../lib/format'
import { usePresidentStore } from '../../stores/presidentStore'
import { Modal } from '../shared/Modal'
import { ActionButton, Pill } from '../shared/ui'

export function MatchReportModal() {
  const report = usePresidentStore((s) => s.lastReport)
  const summary = usePresidentStore((s) => s.seasonSummary)
  const gameOver = usePresidentStore((s) => s.gameOver)
  const profile = usePresidentStore((s) => s.profile)
  const dismiss = usePresidentStore((s) => s.dismissReport)
  const live = usePresidentStore((s) => s.liveMatch)
  if (!report || !profile || summary || gameOver || live) return null
  const result = report.goalsFor > report.goalsAgainst ? 'W' : report.goalsFor === report.goalsAgainst ? 'D' : 'L'
  const color = result === 'W' ? 'text-money' : result === 'D' ? 'text-zinc-300' : 'text-crisis'
  const home = report.home ? profile.clubShort : report.opponent
  const away = report.home ? report.opponent : profile.clubShort

  return (
    <Modal open title="Fim de jogo" onClose={dismiss}>
      <div className="p-6">
        <div className="text-[11px] font-semibold tracking-widest text-muted uppercase">{report.competition === 'estadual' ? 'Estadual' : `Rodada ${report.round}`} · fim de jogo</div>
        <div className={`mt-2 font-display text-5xl tracking-wide ${color}`}>
          {result === 'W' ? 'Vitória!' : result === 'D' ? 'Empate' : 'Derrota'}
        </div>
        <div className="mt-3 flex items-center justify-center gap-3 rounded-2xl border border-line bg-bg/60 p-4">
          <span className="min-w-0 flex-1 truncate text-right text-sm font-semibold">{home}</span>
          <span className="font-display text-4xl tabular-nums">
            {report.home ? report.goalsFor : report.goalsAgainst} × {report.home ? report.goalsAgainst : report.goalsFor}
          </span>
          <span className="min-w-0 flex-1 truncate text-sm font-semibold">{away}</span>
        </div>
        {report.highlights.length ? (
          <ul className="mt-3 space-y-1 text-sm text-zinc-300">
            {report.highlights.map((h, i) => (
              <li key={i}>{h}</li>
            ))}
          </ul>
        ) : null}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {report.attendance > 0 ? <Pill>Público {report.attendance.toLocaleString('pt-BR')}</Pill> : null}
          <Pill accent={report.revenue >= 0 ? 'money' : 'crisis'}>
            Saldo da rodada {report.revenue >= 0 ? '+' : '−'}
            {formatMoney(Math.abs(report.revenue))}
          </Pill>
        </div>
        <ActionButton accent="gold" className="mt-5 w-full" onClick={dismiss}>
          Voltar ao gabinete
        </ActionButton>
      </div>
    </Modal>
  )
}

const OUTCOME_TEXT = {
  campeao: { title: 'Campeão!', tone: 'text-gold' },
  acesso: { title: 'Acesso garantido!', tone: 'text-money' },
  rebaixado: { title: 'Rebaixado', tone: 'text-crisis' },
  manteve: { title: 'Temporada encerrada', tone: 'text-white' },
} as const

export function SeasonSummaryModal() {
  const summary = usePresidentStore((s) => s.seasonSummary)
  const report = usePresidentStore((s) => s.lastReport)
  const dismiss = usePresidentStore((s) => s.dismissSeasonSummary)
  if (!summary) return null
  const o = OUTCOME_TEXT[summary.outcome]
  return (
    <Modal open title="Fim de temporada" onClose={dismiss}>
      <div className="p-6 text-center">
        <Trophy size={40} className={`mx-auto ${o.tone}`} aria-hidden="true" />
        <div className="mt-2 text-[11px] font-semibold tracking-widest text-muted uppercase">
          Temporada {summary.season} · {getDivision(summary.division).short}
        </div>
        <div className={`mt-1 font-display text-5xl tracking-wide ${o.tone}`}>{o.title}</div>
        <p className="mt-2 text-sm text-zinc-300">
          {summary.position}º lugar. Próxima temporada na {getDivision(summary.nextDivision).short}.
        </p>
        <div className="mt-3 flex flex-wrap justify-center gap-1.5">
          {summary.prize > 0 ? <Pill accent="money">Prêmio {formatMoney(summary.prize)}</Pill> : null}
          {summary.libertadoresQualified ? <Pill accent="gold">Vaga na Libertadores</Pill> : null}
        </div>
        {report ? (
          <p className="mt-3 text-xs text-zinc-300">
            Último jogo: {report.goalsFor} × {report.goalsAgainst} contra o {report.opponent}.
          </p>
        ) : null}
        <p className="mt-2 text-xs text-muted">Os atletas envelheceram um ano e o mercado foi renovado.</p>
        <ActionButton accent="gold" className="mt-5 w-full" onClick={dismiss}>
          Começar a nova temporada
        </ActionButton>
      </div>
    </Modal>
  )
}

export function GameOverScreen({ onNewCareer }: { onNewCareer: () => void }) {
  const gameOver = usePresidentStore((s) => s.gameOver)
  const profile = usePresidentStore((s) => s.profile)
  const res = usePresidentStore((s) => s.resources)
  const stats = usePresidentStore((s) => s.stats)
  const restart = usePresidentStore((s) => s.restartSmallerClub)
  if (!gameOver || !profile) return null
  const saf = gameOver === 'saf'
  const jailed = gameOver === 'prisao'
  return (
    <div className="animate-fade-up mx-auto max-w-lg rounded-3xl border border-line bg-card p-6 text-center">
      {saf ? (
        <Handshake size={44} className="mx-auto text-gold" aria-hidden="true" />
      ) : (
        <Gavel size={44} className="mx-auto text-crisis" aria-hidden="true" />
      )}
      <h1 className={`mt-3 font-display text-5xl tracking-wide ${saf ? 'text-gold' : 'text-crisis'}`}>
        {saf ? 'Clube vendido' : jailed ? 'Preso' : 'Impeachment'}
      </h1>
      <p className="mt-2 text-sm text-zinc-300">
        {saf
          ? `${profile.presidentName} assinou a SAF do ${profile.clubName} e saiu pela porta dos fundos com a conta recheada.`
          : jailed
            ? `A Polícia Federal levou ${profile.presidentName} da sede do ${profile.clubName} às 6h da manhã. A Justiça confiscou 70% do patrimônio.`
            : `O conselho deliberativo afastou ${profile.presidentName} da presidência do ${profile.clubName}.`}
      </p>
      <dl className="mt-4 grid grid-cols-3 gap-2 text-xs">
        <div className="rounded-xl border border-line bg-bg/50 p-2">
          <dt className="text-muted">Patrimônio</dt>
          <dd className="font-semibold text-gold">{formatMoney(res.personalWealth)}</dd>
        </div>
        <div className="rounded-xl border border-line bg-bg/50 p-2">
          <dt className="text-muted">Temporadas</dt>
          <dd className="font-semibold">{stats.seasonsCompleted}</dd>
        </div>
        <div className="rounded-xl border border-line bg-bg/50 p-2">
          <dt className="text-muted">Títulos</dt>
          <dd className="font-semibold">{stats.titles + stats.libertadores + stats.estaduais + stats.copasDoBrasil}</dd>
        </div>
      </dl>
      <div className="mt-6 grid gap-2">
        <ActionButton accent="gold" onClick={restart}>
          Assumir um clube menor (mantém o patrimônio)
        </ActionButton>
        <ActionButton variant="ghost" onClick={onNewCareer}>
          Nova carreira do zero
        </ActionButton>
      </div>
    </div>
  )
}
