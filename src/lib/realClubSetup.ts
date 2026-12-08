import { DEBT_INTEREST_PER_ROUND, STARTING_DEBT } from '../data/president/divisions'
import { STADIUM_LEVELS } from '../data/president/infrastructure'
import { gameBudget, isGiant } from '../data/realClubs'
import type { RealClub } from '../types/clubs'
import type { LeagueDivisionId } from '../types/president'
import { fanBaseFor } from './presidentEngine'

/** Condições de posse de um clube: divisão, dinheiro, dívida, estrutura e clima político. */
export interface ClubStart {
  division: LeagueDivisionId
  clubVault: number
  debt: number
  debtInterest: number
  approval: number
  mediaPressure: number
  stadiumLevel: number
  ctLevel: number
  membershipLevel: number
  fanBase: number
  /** Bônus de overall do elenco inicial em relação à média da divisão. */
  squadBonus: number
  /** Manchete da posse. */
  headline: string
  /** Rótulo curto da situação (Gigante em crise, Tradicional endividado…). */
  situation: string
}

const TIER: Record<LeagueDivisionId, number> = { 'serie-a': 1, 'serie-b': 2, 'serie-c': 3, 'serie-d': 4 }

/** Nível de estádio do jogo que corresponde à capacidade real (o maior que cabe nela). */
export const stadiumLevelForCapacity = (capacity: number): number => {
  let level = 0
  for (const s of STADIUM_LEVELS) if (capacity >= s.capacity) level = s.level
  return level
}

export const clubStartFor = (club: RealClub): ClubStart => {
  const division: LeagueDivisionId = club.division === 'sul-americano' ? 'serie-a' : club.division
  const budget = gameBudget(club)
  const giant = isGiant(club)
  const tier = TIER[division]
  // Clubes de massa chegam com dívida pesada e cobrança imediata; os pequenos, com o cofre raspado.
  const debtShare = giant ? 1 : division === 'serie-a' ? 0.5 : 0.4
  const debt = Math.max(STARTING_DEBT * (tier === 4 ? 0.5 : 1), Math.round(budget * debtShare))
  const clubVault = Math.max(250000, Math.round(budget * 0.12))
  const approval = giant ? 42 : division === 'serie-a' ? 48 : 52
  const mediaPressure = giant ? 48 : division === 'serie-a' ? 35 : 20 + Math.round(club.prestige / 10)
  const ctLevel = club.prestige >= 85 ? 3 : club.prestige >= 70 ? 2 : club.prestige >= 50 ? 1 : 0
  const membershipLevel = club.prestige >= 85 ? 2 : club.prestige >= 60 ? 1 : 0
  const fanBase = Math.round(fanBaseFor(tier, 0) * (0.6 + club.prestige / 100))
  const squadBonus = Math.round((club.prestige - 60) / 12) - 2
  const situation = giant
    ? 'Gigante em crise'
    : division === 'serie-a'
      ? 'Elite com o pé no rebaixamento'
      : club.prestige >= 55
        ? 'Tradicional tentando voltar'
        : 'Pequeno com sonho grande'
  const headline = giant
    ? `${club.name} anuncia novo presidente em meio a dívida bilionária, organizada na porta da sede e conselho rachado.`
    : `${club.name} empossa novo presidente no ${club.stadium}. Promessa: "colocar o clube no lugar que merece".`
  return {
    division,
    clubVault,
    debt,
    debtInterest: DEBT_INTEREST_PER_ROUND,
    approval,
    mediaPressure,
    stadiumLevel: stadiumLevelForCapacity(club.capacity),
    ctLevel,
    membershipLevel,
    fanBase,
    squadBonus,
    headline,
    situation,
  }
}
