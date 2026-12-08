import { Play, Radio } from 'lucide-react'
import { isDerby } from '../../data/president/clubs'
import { derbyName } from '../../data/realClubs'
import { ROUNDS_PER_SEASON } from '../../data/president/divisions'
import { USER_CLUB_ID } from '../../lib/presidentEngine'
import { usePresidentStore } from '../../stores/presidentStore'
import { notify } from '../../stores/toastStore'
import { ActionButton } from '../shared/ui'
import { RivalBadge } from './ClubCrest'

/** Card do próximo jogo com o botão de jogar a rodada. */
export function PlayRoundButton() {
  const round = usePresidentStore((s) => s.round)
  const fixtures = usePresidentStore((s) => s.fixtures)
  const rivals = usePresidentStore((s) => s.rivals)
  const crises = usePresidentStore((s) => s.crises.length)
  const gameOver = usePresidentStore((s) => s.gameOver)
  const realClubId = usePresidentStore((s) => s.profile?.realClubId)
  const refereeRounds = usePresidentStore((s) => s.refereeRounds)
  const playRound = usePresidentStore((s) => s.playRound)
  const startLiveMatch = usePresidentStore((s) => s.startLiveMatch)

  const fixture = fixtures.find((f) => f.round === round && (f.home === USER_CLUB_ID || f.away === USER_CLUB_ID))
  const opponentId = fixture ? (fixture.home === USER_CLUB_ID ? fixture.away : fixture.home) : null
  const opponent = rivals.find((r) => r.id === opponentId)
  const derby = opponentId ? isDerby(rivals, opponentId) : false
  const derbyLabel = derby ? derbyName(realClubId, opponent?.realId) : null
  const home = fixture?.home === USER_CLUB_ID

  return (
    <section className="rounded-3xl border border-gold/40 bg-gradient-to-br from-gold/10 to-card p-4">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="text-[11px] font-semibold tracking-widest text-gold uppercase">
            Rodada {Math.min(round, ROUNDS_PER_SEASON)} · {home ? 'em casa' : 'fora'} {derby ? `· CLÁSSICO${derbyLabel ? ` · ${derbyLabel.toUpperCase()}` : ''}` : ''}
          </div>
          <div className="mt-1 flex items-center gap-2">
            {opponent ? <RivalBadge short={opponent.short} color={opponent.color} colors={opponent.colors} /> : null}
            <span className="truncate text-lg font-semibold">{opponent ? `vs ${opponent.name}` : 'Sem jogo'}</span>
          </div>
          <div className="mt-0.5 text-[11px] text-muted">
            Força do rival: {opponent?.strength ?? '—'}
            {refereeRounds > 0 ? ` · arbitragem "amiga" por ${refereeRounds} rodada(s)` : ''}
          </div>
        </div>
        <div className="flex shrink-0 flex-col gap-1.5">
          <ActionButton
            accent="gold"
            className="px-4 py-2.5"
            disabled={crises > 0 || gameOver !== null}
            onClick={() => {
              const result = startLiveMatch()
              if (!result.ok) notify(result)
            }}
          >
            <Radio size={15} aria-hidden="true" /> Ao vivo
          </ActionButton>
          <ActionButton
            size="sm"
            variant="ghost"
            disabled={crises > 0 || gameOver !== null}
            onClick={() => {
              const result = playRound()
              if (!result.ok) notify(result)
            }}
          >
            <Play size={12} aria-hidden="true" /> Simular
          </ActionButton>
        </div>
      </div>
      {crises > 0 ? (
        <p className="mt-2 text-xs font-semibold text-crisis">Resolva as crises no Gabinete antes de entrar em campo.</p>
      ) : null}
    </section>
  )
}
