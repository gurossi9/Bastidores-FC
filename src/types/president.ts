export type DivisionId = 'serie-d' | 'serie-c' | 'serie-b' | 'serie-a' | 'libertadores'

export interface Division {
  id: DivisionId
  name: string
  short: string
  tier: number
}

export interface ClubColors {
  primary: string
  secondary: string
}

export interface PresidentProfile {
  presidentName: string
  clubName: string
  clubShort: string
  colors: ClubColors
  startedAt: number
}

export interface PresidentResources {
  clubVault: number
  personalWealth: number
  politicalEnergy: number
  maxPoliticalEnergy: number
  approval: number
  mediaPressure: number
}
