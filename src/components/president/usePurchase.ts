import { useCallback } from 'react'
import { salaryFor, transferValue } from '../../data/president/squadPool'
import { clubToPlayerSession, transferFeeSession } from '../../lib/contracts'
import { personalityFromId } from '../../lib/football'
import { useNegotiationStore } from '../../stores/negotiationStore'
import { usePresidentStore } from '../../stores/presidentStore'
import { notify } from '../../stores/toastStore'
import type { SquadPlayer } from '../../types/president'

/** Compra em duas etapas: passe com o clube vendedor, depois contrato com o atleta. */
export function usePurchase() {
  const openNegotiation = useNegotiationStore((s) => s.open)
  const clubName = usePresidentStore((s) => s.profile?.clubName)

  return useCallback(
    (p: SquadPlayer) => {
      const st = usePresidentStore.getState
      const club = p.fromClub ?? 'clube vendedor'
      openNegotiation(
        transferFeeSession({
          player: p,
          sellerClub: club,
          marketValue: transferValue(p),
          directorPersonality: personalityFromId(`${club}:diretor`),
        }),
        (fee) => {
          if (fee.status !== 'accepted') {
            if (fee.status !== 'cancelled') st().negotiationFailed(p.id, fee.status, (fee.values.bribe ?? 0) > 0)
            return
          }
          notify({ ok: true, message: `Passe acertado com o ${club}. Agora é com o atleta.` }, 'Etapa 1 de 2')
          window.setTimeout(() => {
            openNegotiation(
              clubToPlayerSession({
                player: p,
                baseSalary: Math.max(p.salary, salaryFor(p.overall, p.isStar)),
                marketValue: transferValue(p),
                renewal: false,
                clubName: clubName ?? 'clube',
              }),
              (contract) => {
                if (contract.status === 'accepted') notify(st().signFromMarket(p.id, fee.values, contract.values), 'Contratação')
                else if (contract.status !== 'cancelled') {
                  st().negotiationFailed(p.id, contract.status, (contract.values.underTable ?? 0) + (contract.values.kickback ?? 0) > 0)
                  notify({ ok: false, message: `${p.nickname} não fechou o contrato. O acordo com o ${club} caiu.` })
                }
              },
            )
          }, 350)
        },
      )
    },
    [openNegotiation, clubName],
  )
}
