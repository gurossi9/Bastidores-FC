import { useMemo } from 'react'
import { useAgentStore } from '../../stores/agentStore'
import { usePhoneStore } from '../../stores/phoneStore'
import { usePlayerCareerStore } from '../../stores/playerCareerStore'
import { usePresidentStore } from '../../stores/presidentStore'
import { useUltrasStore } from '../../stores/ultrasStore'
import { getUltrasRank } from '../../data/ultras/ranks'
import type { PhoneMode } from '../../types/phone'

export const MODE_LABEL: Record<PhoneMode, string> = { agent: 'Empresário', president: 'Cartola', player: 'Jogador', fans: 'Torcida' }

/** Saldos e indicadores do modo, já prontos para os apps. */
export function useModeSnapshot(mode: PhoneMode) {
  const agent = useAgentStore((s) => s.resources)
  const president = usePresidentStore((s) => s.resources)
  const playerCash = usePlayerCareerStore((s) => s.cash)
  const playerStatus = usePlayerCareerStore((s) => s.status)
  const playerSalary = usePlayerCareerStore((s) => s.contract?.salary ?? 0)
  const ultrasCash = useUltrasStore((s) => s.cash)
  const ultrasStatus = useUltrasStore((s) => s.status)
  const ultrasMembers = useUltrasStore((s) => s.members)
  const ultrasRank = useUltrasStore((s) => s.rank)
  return useMemo(
    () =>
      mode === 'player'
        ? {
            main: playerCash,
            alt: playerSalary,
            mainLabel: 'Conta pessoal',
            altLabel: 'Salário mensal',
            energyPct: Math.round(playerStatus.energia),
            heat: 100 - playerStatus.condicao,
            heatLabel: 'Desgaste físico',
          }
        : mode === 'fans'
          ? {
              main: ultrasCash,
              alt: Math.round(ultrasMembers * getUltrasRank(ultrasRank).monthlyFee),
              mainLabel: 'Caixa da organizada',
              altLabel: 'Mensalidades/mês',
              energyPct: Math.round(ultrasStatus.energia),
              heat: ultrasStatus.calor,
              heatLabel: 'Calor',
            }
          : mode === 'agent'
        ? {
            main: agent.cleanCash,
            alt: agent.dirtyCash,
            mainLabel: 'Conta limpa',
            altLabel: 'Caixa 2',
            energyPct: Math.round((agent.energy / Math.max(1, agent.maxEnergy)) * 100),
            heat: agent.risk,
            heatLabel: 'Risco PF',
          }
        : {
            main: president.clubVault,
            alt: president.personalWealth,
            mainLabel: 'Cofre do clube',
            altLabel: 'Patrimônio pessoal',
            energyPct: Math.round((president.politicalEnergy / Math.max(1, president.maxPoliticalEnergy)) * 100),
            heat: president.investigation,
            heatLabel: 'Investigação PF',
          },
    [mode, agent, president, playerCash, playerStatus, playerSalary, ultrasCash, ultrasStatus, ultrasMembers, ultrasRank],
  )
}

export const useThreads = (mode: PhoneMode) => {
  const threads = usePhoneStore((s) => s.threads)
  return useMemo(() => threads.filter((t) => t.mode === mode).sort((a, b) => b.updatedAt - a.updatedAt), [threads, mode])
}

export const clock = (at: number): string => new Date(at).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
