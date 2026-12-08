import { useMemo } from 'react'
import { useAgentStore } from '../../stores/agentStore'
import { usePhoneStore } from '../../stores/phoneStore'
import { usePresidentStore } from '../../stores/presidentStore'
import type { PhoneMode } from '../../types/phone'

export const MODE_LABEL: Record<PhoneMode, string> = { agent: 'Empresário', president: 'Cartola' }

/** Saldos e indicadores do modo, já prontos para os apps. */
export function useModeSnapshot(mode: PhoneMode) {
  const agent = useAgentStore((s) => s.resources)
  const president = usePresidentStore((s) => s.resources)
  return useMemo(
    () =>
      mode === 'agent'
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
    [mode, agent, president],
  )
}

export const useThreads = (mode: PhoneMode) => {
  const threads = usePhoneStore((s) => s.threads)
  return useMemo(() => threads.filter((t) => t.mode === mode).sort((a, b) => b.updatedAt - a.updatedAt), [threads, mode])
}

export const clock = (at: number): string => new Date(at).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
