import type { MembershipLevel, SponsorOffer, StadiumLevel, TrainingCenterLevel } from '../../types/president'

export const STADIUM_LEVELS: StadiumLevel[] = [
  { level: 0, name: 'Estádio Municipal caindo aos pedaços', capacity: 6000, cost: 0, maintenance: 3000 },
  { level: 1, name: 'Arquibancada reformada', capacity: 12000, cost: 400000, maintenance: 8000 },
  { level: 2, name: 'Estádio com cobertura e cadeiras', capacity: 22000, cost: 2000000, maintenance: 20000 },
  { level: 3, name: 'Arena moderna com camarotes', capacity: 38000, cost: 12000000, maintenance: 60000 },
  { level: 4, name: 'Arena padrão FIFA', capacity: 55000, cost: 60000000, maintenance: 180000 },
]

export const TRAINING_CENTER_LEVELS: TrainingCenterLevel[] = [
  { level: 0, name: 'Campo de terra emprestado', cost: 0, maintenance: 1000, growthChance: 0.02, moraleBonus: -2 },
  { level: 1, name: 'CT básico com vestiário', cost: 250000, maintenance: 5000, growthChance: 0.05, moraleBonus: 0 },
  { level: 2, name: 'CT com academia e fisioterapia', cost: 1500000, maintenance: 15000, growthChance: 0.08, moraleBonus: 2 },
  { level: 3, name: 'CT de ponta com análise de desempenho', cost: 8000000, maintenance: 50000, growthChance: 0.12, moraleBonus: 4 },
  { level: 4, name: 'Centro de excelência com hotel', cost: 35000000, maintenance: 140000, growthChance: 0.16, moraleBonus: 6 },
]

export const MEMBERSHIP_LEVELS: MembershipLevel[] = [
  { level: 0, name: 'Carteirinha de papel', cost: 0, memberMultiplier: 0.02, monthlyFee: 20 },
  { level: 1, name: 'Sócio-torcedor com app', cost: 120000, memberMultiplier: 0.05, monthlyFee: 35 },
  { level: 2, name: 'Planos ouro e prata', cost: 900000, memberMultiplier: 0.09, monthlyFee: 55 },
  { level: 3, name: 'Programa com desconto em parceiros', cost: 5000000, memberMultiplier: 0.14, monthlyFee: 80 },
  { level: 4, name: 'Experiência VIP nacional', cost: 25000000, memberMultiplier: 0.2, monthlyFee: 120 },
]

export const SPONSOR_OFFERS: SponsorOffer[] = [
  { id: 'padaria', name: 'Padaria Pão Nosso (manga)', minTier: 4, perRound: 6000, signingBonus: 10000, minApproval: 0, rounds: 18, pressure: 0 },
  { id: 'autopecas', name: 'Auto Peças do Trevo (master)', minTier: 4, perRound: 15000, signingBonus: 30000, minApproval: 40, rounds: 18, pressure: 0 },
  { id: 'bet-local', name: 'BetBola Regional (master)', minTier: 4, perRound: 35000, signingBonus: 80000, minApproval: 0, rounds: 18, pressure: 8 },
  { id: 'cooperativa', name: 'Cooperativa Agro do Vale (master)', minTier: 3, perRound: 70000, signingBonus: 200000, minApproval: 45, rounds: 18, pressure: 0 },
  { id: 'banco-digital', name: 'Banco Digital Nu-Vem (master)', minTier: 2, perRound: 280000, signingBonus: 1000000, minApproval: 50, rounds: 18, pressure: 0 },
  { id: 'bet-nacional', name: 'MegaBet Brasil (master)', minTier: 2, perRound: 450000, signingBonus: 2000000, minApproval: 0, rounds: 18, pressure: 12 },
  { id: 'cia-aerea', name: 'Voa Brasil Linhas Aéreas (master)', minTier: 1, perRound: 1800000, signingBonus: 8000000, minApproval: 55, rounds: 18, pressure: 0 },
  { id: 'petro-sheik', name: 'Emirados Petro Holding (master)', minTier: 1, perRound: 3500000, signingBonus: 20000000, minApproval: 0, rounds: 18, pressure: 15 },
]

export const getSponsor = (id: string): SponsorOffer | undefined => SPONSOR_OFFERS.find((s) => s.id === id)

export const LOAN_OPTIONS = [
  { id: 'agiota', name: 'Empréstimo com empresário amigo', multiplier: 1, interest: 0.03 },
  { id: 'banco', name: 'Empréstimo bancário', multiplier: 3, interest: 0.015 },
  { id: 'antecipacao-tv', name: 'Antecipar cotas de TV', multiplier: 5, interest: 0.01 },
] as const

/** Base em R$ do empréstimo (multiplicada pela escala da divisão). */
export const LOAN_BASE = 150000
