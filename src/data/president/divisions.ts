import type { ClubColors, Division, PresidentResources } from '../../types/president'

export const DIVISIONS: Division[] = [
  { id: 'serie-d', name: 'Campeonato Brasileiro Série D', short: 'Série D', tier: 4 },
  { id: 'serie-c', name: 'Campeonato Brasileiro Série C', short: 'Série C', tier: 3 },
  { id: 'serie-b', name: 'Campeonato Brasileiro Série B', short: 'Série B', tier: 2 },
  { id: 'serie-a', name: 'Campeonato Brasileiro Série A', short: 'Série A', tier: 1 },
  { id: 'libertadores', name: 'Copa Libertadores', short: 'Libertadores', tier: 0 },
]

export const PRESIDENT_STARTING_RESOURCES: PresidentResources = {
  clubVault: 250000,
  personalWealth: 20000,
  politicalEnergy: 100,
  maxPoliticalEnergy: 100,
  approval: 50,
  mediaPressure: 20,
}

export const IMPEACHMENT_THRESHOLD = 15

export const CLUB_COLOR_PRESETS: { name: string; colors: ClubColors }[] = [
  { name: 'Alvinegro', colors: { primary: '#fafafa', secondary: '#18181b' } },
  { name: 'Rubro-Negro', colors: { primary: '#dc2626', secondary: '#18181b' } },
  { name: 'Alviverde', colors: { primary: '#16a34a', secondary: '#fafafa' } },
  { name: 'Tricolor', colors: { primary: '#dc2626', secondary: '#1d4ed8' } },
  { name: 'Celeste', colors: { primary: '#0ea5e9', secondary: '#fafafa' } },
  { name: 'Grená', colors: { primary: '#7f1d1d', secondary: '#fafafa' } },
]

export const SUGGESTED_CLUBS: { name: string; short: string }[] = [
  { name: 'Sport Clube Operário Paulista', short: 'OPE' },
  { name: 'Esporte Clube Ferroviário', short: 'FER' },
  { name: 'Associação Atlética Industrial', short: 'IND' },
  { name: 'Clube Atlético Princesa do Vale', short: 'PRV' },
]
