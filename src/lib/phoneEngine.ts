import { REAL_CLUBS } from '../data/realClubs'
import { getContact, type PhoneContactDef } from '../data/phone/contacts'
import {
  benchComplaint,
  clubOffer,
  councilFavor,
  crisisAlert,
  crowdPressure,
  fanReaction,
  FAN_HANDLES,
  lawyerWarning,
  matchReaction,
  personalProblem,
  POSITIONS_PT,
  policeRaid,
  pressInterview,
  pressTip,
  raiseRequest,
  RUMOR_TEMPLATES,
  sideDeal,
  windowOpened,
  type PhoneBuildContext,
  type PhoneSubject,
} from '../data/phone/messages'
import {
  boardRequest,
  careerMatchReaction,
  careerOfferAlert,
  coachTalk,
  fanMessage,
  fansEventAlert,
  fansMatchReaction,
  LIFE_RUMORS_FANS,
  LIFE_RUMORS_PLAYER,
  momCall,
  nightOutInvite,
  policeBriefing,
  reporterInterview,
  sponsorPitch,
  wingFunding,
} from '../data/phone/messagesLife'
import { getUltrasEvent } from '../data/ultras/events'
import { getUltrasRank } from '../data/ultras/ranks'
import { getCareerEvent } from '../data/playerCareer/events'
import { getCrisis } from '../data/president/crises'
import { generateSquadPlayer } from '../data/president/squadPool'
import { REGIONS } from '../data/agent/regions'
import { scoutForRegion, takenRealIds } from '../data/agent/realMarket'
import { getAgentRank } from '../data/agent/ranks'
import { isModePlayable } from '../data/shared/modes'
import { useAgentStore } from '../stores/agentStore'
import { usePhoneStore, type ThreadDraft } from '../stores/phoneStore'
import { usePlayerCareerStore } from '../stores/playerCareerStore'
import { usePresidentStore } from '../stores/presidentStore'
import { useSharedStore } from '../stores/sharedStore'
import { useUltrasStore } from '../stores/ultrasStore'
import type { PhoneBaseline, PhoneEffect, PhoneMode, PhoneThread, PhoneTone } from '../types/phone'
import type { Position } from '../types/agent'
import { MAX_SCOUTED, windowStatus } from './agentEngine'
import { playSound } from './audio'
import { clamp, formatCompactMoney } from './format'
import { isWindowOpen } from './presidentEngine'
import { chance, pick, randInt } from './random'

/** Enquanto o celular mexe nas stores, o extrato automático fica quieto (o celular já lança a própria linha). */
let phoneApplying = 0
const whilePhoneApplies = <T,>(fn: () => T): T => {
  phoneApplying += 1
  try {
    return fn()
  } finally {
    phoneApplying -= 1
  }
}

const DAY_MS = 10 * 60_000
const FIRST_MESSAGE_MS = 25_000

/** Qual modo o celular acompanha agora (o celular existe dentro dos quatro modos, com carreira em andamento). */
export const phoneModeFor = (screen: string): PhoneMode | null => {
  // Modo bloqueado no lançamento não tem celular (nem mensagens novas), mesmo com carreira salva.
  if (!isModePlayable(screen)) return null
  if (screen === 'agent' && useAgentStore.getState().profile) return 'agent'
  if (screen === 'president' && usePresidentStore.getState().profile && !usePresidentStore.getState().gameOver) return 'president'
  if (screen === 'player') {
    const p = usePlayerCareerStore.getState()
    if (p.profile && !p.retired) return 'player'
  }
  if (screen === 'fans') {
    const u = useUltrasStore.getState()
    if (u.leader && !u.retired) return 'fans'
  }
  return null
}

export interface PhoneBalances {
  main: number
  alt: number
  mainLabel: string
  altLabel: string
}

export const balancesFor = (mode: PhoneMode): PhoneBalances => {
  if (mode === 'agent') {
    const r = useAgentStore.getState().resources
    return { main: r.cleanCash, alt: r.dirtyCash, mainLabel: 'Conta limpa', altLabel: 'Caixa 2' }
  }
  if (mode === 'player') {
    const p = usePlayerCareerStore.getState()
    return { main: p.cash, alt: p.contract?.salary ?? 0, mainLabel: 'Conta pessoal', altLabel: 'Salário mensal' }
  }
  if (mode === 'fans') {
    const u = useUltrasStore.getState()
    return { main: u.cash, alt: Math.round(u.members * getUltrasRank(u.rank).monthlyFee), mainLabel: 'Caixa da organizada', altLabel: 'Mensalidades/mês' }
  }
  const r = usePresidentStore.getState().resources
  return { main: r.clubVault, alt: r.personalWealth, mainLabel: 'Cofre do clube', altLabel: 'Patrimônio pessoal' }
}

const buildContext = (mode: PhoneMode, subject?: PhoneSubject): PhoneBuildContext => {
  const b = balancesFor(mode)
  const a = useAgentStore.getState().resources
  const p = usePresidentStore.getState().resources
  return {
    mode,
    main: Math.max(0, b.main),
    alt: Math.max(0, b.alt),
    risk: a.risk,
    approval: p.approval,
    pressure: p.mediaPressure,
    investigation: p.investigation,
    ...(subject ? { subject } : {}),
  }
}

const agentSubjects = (): PhoneSubject[] =>
  useAgentStore.getState().roster.map((p) => ({
    id: p.id,
    nickname: p.nickname,
    salary: p.salary,
    position: p.position,
    real: Boolean(p.realId),
  }))

const squadSubjects = (): PhoneSubject[] =>
  usePresidentStore.getState().squad.map((p) => ({
    id: p.id,
    nickname: p.nickname,
    salary: p.salary,
    position: p.position,
    real: Boolean(p.realId),
    starter: p.starter,
  }))

export const subjectsFor = (mode: PhoneMode): PhoneSubject[] =>
  mode === 'agent' ? agentSubjects() : mode === 'president' ? squadSubjects() : []

// ——— Efeitos ———

const EFFECT_LABELS: Partial<Record<keyof PhoneEffect, string>> = {
  cash: 'Caixa',
  cleanCash: 'Conta limpa',
  dirtyCash: 'Caixa 2',
  vault: 'Cofre',
  personal: 'Patrimônio',
}

/** O jogador tem saldo para pagar o que a opção custa? */
export const canAfford = (mode: PhoneMode, effect: PhoneEffect | undefined): boolean => {
  if (!effect) return true
  if (mode === 'agent') {
    const r = useAgentStore.getState().resources
    return r.cleanCash + (effect.cleanCash ?? 0) >= 0 && r.dirtyCash + (effect.dirtyCash ?? 0) >= 0 && r.energy + (effect.energy ?? 0) >= 0
  }
  if (mode === 'player') {
    const p = usePlayerCareerStore.getState()
    return p.cash + (effect.cash ?? 0) >= 0 && p.status.energia + (effect.energy ?? 0) >= 0
  }
  if (mode === 'fans') {
    const u = useUltrasStore.getState()
    return u.cash + (effect.cash ?? 0) >= 0 && u.status.energia + (effect.energy ?? 0) >= 0
  }
  const r = usePresidentStore.getState().resources
  return (
    r.clubVault + (effect.vault ?? 0) >= 0 &&
    r.personalWealth + (effect.personal ?? 0) >= 0 &&
    r.politicalEnergy + (effect.politicalEnergy ?? 0) >= 0
  )
}

/** Aplica um efeito nas stores do modo. Não registra nada no celular além do extrato. */
export const applyEffect = (mode: PhoneMode, effect: PhoneEffect | undefined, subjectId: string | undefined, label: string): void => {
  if (!effect) return
  const phone = usePhoneStore.getState()
  if (mode === 'agent') {
    whilePhoneApplies(() => useAgentStore.setState((s) => {
      const r = { ...s.resources }
      if (effect.cleanCash) r.cleanCash = Math.max(0, r.cleanCash + effect.cleanCash)
      if (effect.dirtyCash) r.dirtyCash = Math.max(0, r.dirtyCash + effect.dirtyCash)
      if (effect.risk) r.risk = clamp(r.risk + effect.risk, 0, 100)
      if (effect.prestige) r.prestige = Math.max(0, r.prestige + effect.prestige)
      if (effect.energy) r.energy = clamp(r.energy + effect.energy, 0, r.maxEnergy)
      const roster = s.roster.map((p) => {
        if (effect.teamMorale) p = { ...p, morale: clamp(p.morale + effect.teamMorale, 0, 100) }
        if (subjectId && p.id === subjectId) {
          return {
            ...p,
            morale: clamp(p.morale + (effect.morale ?? 0), 0, 100),
            hype: clamp(p.hype + (effect.hype ?? 0), 0, 100),
          }
        }
        return p
      })
      return { resources: r, roster }
    }))
    if (effect.cleanCash) phone.pushLedger({ mode, label, amount: effect.cleanCash, alt: false })
    if (effect.dirtyCash) phone.pushLedger({ mode, label, amount: effect.dirtyCash, alt: true })
    return
  }
  if (mode === 'player') {
    whilePhoneApplies(() => usePlayerCareerStore.setState((s) => {
      const st = { ...s.status }
      if (effect.energy) st.energia = clamp(st.energia + effect.energy, 0, 100)
      if (effect.fame) st.fama = clamp(st.fama + effect.fame, 0, 100)
      if (effect.discipline) st.disciplina = clamp(st.disciplina + effect.discipline, 0, 100)
      if (effect.coachRel) st.relacaoTecnico = clamp(st.relacaoTecnico + effect.coachRel, 0, 100)
      if (effect.condition) st.condicao = clamp(st.condicao + effect.condition, 0, 100)
      if (effect.mood) st.moral = clamp(st.moral + effect.mood, 0, 100)
      return { status: st, cash: effect.cash ? Math.max(0, s.cash + effect.cash) : s.cash }
    }))
    if (effect.cash) phone.pushLedger({ mode, label, amount: effect.cash, alt: false })
    return
  }
  if (mode === 'fans') {
    whilePhoneApplies(() => useUltrasStore.setState((s) => {
      const st = { ...s.status }
      if (effect.energy) st.energia = clamp(st.energia + effect.energy, 0, 100)
      if (effect.respect) st.respeito = clamp(st.respeito + effect.respect, 0, 100)
      if (effect.heat) st.calor = clamp(st.calor + effect.heat, 0, 100)
      if (effect.image) st.imagemPublica = clamp(st.imagemPublica + effect.image, 0, 100)
      if (effect.boardRel) st.relacaoDiretoria = clamp(st.relacaoDiretoria + effect.boardRel, 0, 100)
      if (effect.authRel) st.relacaoAutoridades = clamp(st.relacaoAutoridades + effect.authRel, 0, 100)
      if (effect.unity) st.unidade = clamp(st.unidade + effect.unity, 0, 100)
      return { status: st, cash: effect.cash ? Math.max(0, s.cash + effect.cash) : s.cash }
    }))
    if (effect.cash) phone.pushLedger({ mode, label, amount: effect.cash, alt: false })
    return
  }
  whilePhoneApplies(() => usePresidentStore.setState((s) => {
    const r = { ...s.resources }
    if (effect.vault) r.clubVault += effect.vault
    if (effect.personal) r.personalWealth += effect.personal
    if (effect.approval) r.approval = clamp(r.approval + effect.approval, 0, 100)
    if (effect.pressure) r.mediaPressure = clamp(r.mediaPressure + effect.pressure, 0, 100)
    if (effect.investigation) r.investigation = clamp(r.investigation + effect.investigation, 0, 100)
    if (effect.politicalEnergy) r.politicalEnergy = clamp(r.politicalEnergy + effect.politicalEnergy, 0, r.maxPoliticalEnergy)
    const squad = s.squad.map((p) => {
      if (effect.teamMorale) p = { ...p, morale: clamp(p.morale + effect.teamMorale, 0, 100) }
      if (subjectId && p.id === subjectId) {
        return {
          ...p,
          morale: clamp(p.morale + (effect.morale ?? 0), 0, 100),
          fame: clamp(p.fame + (effect.hype ?? 0) * 0.5, 0, 100),
        }
      }
      return p
    })
    return { resources: r, squad }
  }))
  if (effect.vault) phone.pushLedger({ mode, label, amount: effect.vault, alt: false })
  if (effect.personal) phone.pushLedger({ mode, label, amount: effect.personal, alt: true })
}

const describeEffect = (effect: PhoneEffect | undefined): string => {
  if (!effect) return ''
  const parts: string[] = []
  for (const key of ['cleanCash', 'dirtyCash', 'vault', 'personal', 'cash'] as const) {
    const v = effect[key]
    if (v) parts.push(`${v > 0 ? '+' : '−'}${formatCompactMoney(Math.abs(v))} ${EFFECT_LABELS[key] ?? ''}`.trim())
  }
  return parts.join(' · ')
}
export { describeEffect }

// ——— Talentos (olheiro) ———

const giveScoutedTalent = (mode: PhoneMode): string => {
  if (mode === 'player' || mode === 'fans') return ''
  if (mode === 'agent') {
    let result = ''
    useAgentStore.setState((s) => {
      const rank = getAgentRank(s.resources.prestige)
      const region = [...REGIONS].filter((r) => r.minRank <= rank.index).pop() ?? REGIONS[0]
      if (!region) return {}
      const taken = takenRealIds([...s.roster, ...s.scouted.map((sp) => sp.player)])
      const found = scoutForRegion(region.id, 0, taken, Date.now())
      result = `${found.player.nickname} (${found.player.position}, ${found.player.age} anos) entrou na sua lista de observação.`
      return { scouted: [found, ...s.scouted].slice(0, MAX_SCOUTED) }
    })
    return result
  }
  let result = ''
  usePresidentStore.setState((s) => {
    const positions: Position[] = ['GOL', 'ZAG', 'LAT', 'VOL', 'MEI', 'PNT', 'ATA']
    const found = generateSquadPlayer(s.division, pick(positions), randInt(2, 6))
    result = `${found.nickname} (${found.position}, ${found.age} anos) apareceu no mercado.`
    return { market: [{ ...found, fromClub: pick(REAL_CLUBS).name }, ...s.market].slice(0, 16) }
  })
  return result
}

// ——— Respostas no Zap ———

export const chooseReply = (threadId: string, optionId: string): { ok: boolean; message: string } => {
  const phone = usePhoneStore.getState()
  const thread = phone.threads.find((t) => t.id === threadId)
  const option = thread?.options.find((o) => o.id === optionId)
  if (!thread || !option) return { ok: false, message: 'Essa conversa já mudou.' }
  if (!canAfford(thread.mode, option.effect)) return { ok: false, message: 'Saldo ou energia insuficiente para essa resposta.' }
  let note = ''
  if (option.call) {
    const res =
      thread.mode === 'player'
        ? option.call.type === 'accept-offer'
          ? usePlayerCareerStore.getState().acceptOffer(option.call.offerId)
          : usePlayerCareerStore.getState().rejectOffer(option.call.offerId)
        : thread.mode === 'fans'
          ? { ok: false, message: 'Essa ação não existe neste modo.' }
          : thread.mode === 'agent'
        ? option.call.type === 'accept-offer'
          ? useAgentStore.getState().acceptOffer(option.call.offerId)
          : useAgentStore.getState().rejectOffer(option.call.offerId)
        : option.call.type === 'accept-offer'
          ? usePresidentStore.getState().acceptOffer(option.call.offerId)
          : usePresidentStore.getState().rejectOffer(option.call.offerId)
    if (!res.ok) {
      phone.addSystemNote(threadId, res.message)
      return { ok: false, message: res.message }
    }
    note = res.message
  }
  const recorded = phone.recordChoice(threadId, optionId, randInt(1400, 2800))
  if (!recorded) return { ok: false, message: 'Essa conversa já mudou.' }
  applyEffect(thread.mode, option.effect, thread.subjectId, `Zap: ${thread.contactName}`)
  if (option.scout) note = whilePhoneApplies(() => giveScoutedTalent(thread.mode))
  if (note) phone.addSystemNote(threadId, note)
  playSound('click')
  return { ok: true, message: note || 'Mensagem enviada.' }
}

// ——— Contatos ———

const contactPrice = (def: PhoneContactDef): number => {
  const b = balancesFor(def.mode)
  const base = def.pays === 'cleanCash' || def.pays === 'vault' || def.pays === 'cash' ? b.main : b.alt
  if (def.costPct <= 0) return 0
  return Math.round(clamp(Math.max(0, base) * def.costPct, def.costMin, def.costMax))
}
export { contactPrice }

export const contactReadyAt = (id: string): number => usePhoneStore.getState().cooldowns[id] ?? 0

export const callContact = (id: string): { ok: boolean; message: string } => {
  const def = getContact(id)
  if (!def) return { ok: false, message: 'Contato não encontrado.' }
  const now = Date.now()
  if (contactReadyAt(id) > now) return { ok: false, message: `${def.name} não atende agora. Tente de novo em instantes.` }
  const price = contactPrice(def)
  const effect: PhoneEffect = { ...def.effect }
  if (def.pays === 'cleanCash') effect.cleanCash = -price
  else if (def.pays === 'dirtyCash') effect.dirtyCash = -price
  else if (def.pays === 'vault') effect.vault = -price
  else if (def.pays === 'cash') effect.cash = -price
  else effect.personal = -price
  if (def.id === 'ag-parceiro') {
    effect.dirtyCash = Math.round(clamp(balancesFor('agent').main * 0.08, 1000, 600000))
    delete effect.cleanCash
  }
  if (!canAfford(def.mode, effect)) return { ok: false, message: 'Saldo ou energia insuficiente para essa ligação.' }
  let extra = ''
  if (def.scout) extra = whilePhoneApplies(() => giveScoutedTalent(def.mode))
  applyEffect(def.mode, effect, undefined, `Ligação: ${def.name}`)
  usePhoneStore.getState().setCooldown(id, now + def.cooldownSeconds * 1000)
  playSound(price > 0 || effect.dirtyCash ? 'coins' : 'click')
  return { ok: true, message: extra ? `${def.result} ${extra}` : def.result }
}

// ——— Plantar notícia ———

export type PlantKind = 'praise-player' | 'praise-boss' | 'rival-crisis'

export interface PlantOption {
  kind: PlantKind
  label: string
  detail: string
  cost: number
  needsPlayer: boolean
}

export const plantOptions = (mode: PhoneMode): PlantOption[] => {
  const b = balancesFor(mode)
  const price = (pct: number, min: number, max: number) => Math.round(clamp(Math.max(0, b.main) * pct, min, max))
  if (mode === 'agent') {
    return [
      { kind: 'praise-player', label: 'Elogiar um atleta seu', detail: 'Paga um setorista para destacar o jogador: hype e moral sobem.', cost: price(0.03, 500, 200000), needsPlayer: true },
      { kind: 'praise-boss', label: 'Elogiar a agência', detail: 'Matéria simpática sobre o trabalho da agência: prestígio sobe.', cost: price(0.04, 700, 300000), needsPlayer: false },
      { kind: 'rival-crisis', label: 'Criar crise num rival', detail: 'Boato sobre "uma agência concorrente" (sem nome). Sai do Caixa 2 e o risco sobe.', cost: Math.min(Math.max(800, Math.round(b.alt * 0.1)), 300000), needsPlayer: false },
    ]
  }
  if (mode === 'player') {
    return [
      { kind: 'praise-boss', label: 'Perfil sobre você', detail: 'Setorista escreve um perfil simpático do atleta: fama e moral sobem.', cost: price(0.03, 300, 150000), needsPlayer: false },
      { kind: 'praise-player', label: 'Vídeo dos seus melhores lances', detail: 'Corte dos lances viraliza nas redes: fama sobe, mas gasta energia.', cost: price(0.02, 200, 100000), needsPlayer: false },
    ]
  }
  if (mode === 'fans') {
    return [
      { kind: 'praise-boss', label: 'Reportagem sobre a festa', detail: 'Matéria sobre a festa da organizada: imagem pública e respeito sobem.', cost: price(0.03, 200, 80000), needsPlayer: false },
      { kind: 'praise-player', label: 'Campanha social da torcida', detail: 'Ação de arrecadação divulgada na imprensa: imagem e relação com a diretoria sobem.', cost: price(0.04, 300, 120000), needsPlayer: false },
    ]
  }
  return [
    { kind: 'praise-player', label: 'Elogiar um atleta do elenco', detail: 'Setorista exalta o jogador: moral e fama sobem.', cost: price(0.012, 1500, 400000), needsPlayer: true },
    { kind: 'praise-boss', label: 'Elogiar o presidente', detail: 'Perfil simpático ao presidente: aprovação sobe e a pressão da mídia cai.', cost: price(0.015, 2000, 600000), needsPlayer: false },
    { kind: 'rival-crisis', label: 'Criar crise num rival', detail: 'Boato sobre "um clube rival" (sem nome) desvia a atenção da mídia. Risco de a PF reparar.', cost: price(0.02, 3000, 800000), needsPlayer: false },
  ]
}

export const plantNews = (kind: PlantKind, subjectId?: string): { ok: boolean; message: string } => {
  const mode = phoneModeFor(useSharedStore.getState().screen)
  if (!mode) return { ok: false, message: 'O celular só funciona dentro de um modo.' }
  const option = plantOptions(mode).find((o) => o.kind === kind)
  if (!option) return { ok: false, message: 'Opção indisponível.' }
  const phone = usePhoneStore.getState()
  const subject = subjectId ? subjectsFor(mode).find((s) => s.id === subjectId) : undefined
  if (option.needsPlayer && (!subject || subject.real)) return { ok: false, message: 'Escolha um atleta da lista.' }
  let effect: PhoneEffect
  let text: string
  let tone: PhoneTone = 'good'
  if (mode === 'player' || mode === 'fans') {
    const isFirst = kind === 'praise-boss'
    if (mode === 'player') {
      effect = isFirst ? { cash: -option.cost, fame: 5, mood: 3 } : { cash: -option.cost, fame: 7, energy: -3 }
      text = isFirst
        ? 'Perfil mostra a rotina do atleta: "treina cedo, escuta o professor e não esquece de onde veio".'
        : 'Corte dos melhores lances do atleta vira o vídeo do dia nas redes: "esse aí vai longe".'
    } else {
      effect = isFirst ? { cash: -option.cost, image: 6, respect: 2 } : { cash: -option.cost, image: 5, boardRel: 3, unity: 1 }
      text = isFirst
        ? 'Mosaico, bateria e bandeirão: reportagem mostra a organizada preparando a festa de domingo.'
        : 'Torcida organizada arrecada cestas básicas antes do clássico e recebe elogio da imprensa e da diretoria.'
    }
  } else if (kind === 'praise-player' && subject) {
    effect = mode === 'agent' ? { cleanCash: -option.cost, hype: 12, morale: 6, risk: 1 } : { vault: -option.cost, hype: 14, morale: 6 }
    text = `${subject.nickname} vive grande fase e o setorista não para de elogiar. Fontes da "Coluna do Meio" garantem: o garoto é a bola da vez.`
  } else if (kind === 'praise-boss') {
    effect = mode === 'agent' ? { cleanCash: -option.cost, prestige: 16 } : { personal: -option.cost, approval: 4, pressure: -8 }
    text =
      mode === 'agent'
        ? 'Agência faz trabalho de formiguinha e vira exemplo de gestão nos bastidores, diz coluna de domingo.'
        : 'Presidente vira "gestor moderno" em perfil de página inteira. O clube comemora; a oposição pede o contracheque da matéria.'
  } else {
    const backfires = chance(mode === 'agent' ? 0.25 : 0.3)
    tone = 'scandal'
    effect =
      mode === 'agent'
        ? { dirtyCash: -option.cost, prestige: 8, risk: backfires ? 14 : 6 }
        : { personal: -option.cost, pressure: backfires ? 4 : -10, investigation: backfires ? 8 : 2, approval: 1 }
    text = backfires
      ? 'Boato plantado contra um rival escapa do controle e a coluna acaba cobrando explicações de quem o espalhou.'
      : 'Um rival não identificado vive dias de crise nos bastidores: "tem dedo de alguém", diz o torcedor.'
  }
  if (!canAfford(mode, effect)) return { ok: false, message: 'Saldo insuficiente para pagar o setorista.' }
  applyEffect(mode, effect, subject?.id, 'Plantão: notícia plantada')
  phone.pushFeed({ mode, author: 'Coluna do Meio', handle: '@colunadomeio', text, kind: 'plantada', tone, likes: randInt(40, 400) })
  phone.setCooldown(`plant-${mode}`, Date.now() + 40_000)
  playSound('camera')
  return { ok: true, message: tone === 'scandal' ? 'Boato no ar. Agora é torcer para ninguém rastrear.' : 'Notícia no ar: o setorista cumpriu a pauta.' }
}

// ——— Atalhos do Bank ———

export interface BankShortcut {
  id: string
  label: string
  detail: string
  cost?: number
}

export const bankShortcuts = (mode: PhoneMode): BankShortcut[] => {
  if (mode === 'agent') {
    const s = useAgentStore.getState()
    const roster = s.roster.length
    const morale = Math.round(Math.max(500, Math.min(250000, s.resources.cleanCash * 0.03)))
    return [
      { id: 'launder', label: 'Enviar Caixa 2 para lavagem', detail: 'Passa todo o Caixa 2 pelas empresas esportivas (taxa de 45% e risco).' },
      ...(s.suspendedUntil ? [{ id: 'lawyers', label: 'Pagar os advogados da suspensão', detail: 'Derruba a suspensão da FIFA com uma liminar cara.' }] : []),
      { id: 'mimo', label: 'Mimo para os atletas', detail: roster ? `Transfere ${formatCompactMoney(morale)} em presentes: moral do elenco sobe.` : 'Sem atletas na carteira.', cost: morale },
    ]
  }
  if (mode === 'player') {
    const cash = usePlayerCareerStore.getState().cash
    const c = Math.round(Math.max(200, Math.min(150000, cash * 0.02)))
    return [
      { id: 'physio', label: 'Pagar sessão de fisioterapia', detail: `Gasta ${formatCompactMoney(c)}: condição e energia sobem.`, cost: c },
      { id: 'family', label: 'Ajudar a família', detail: `Envia ${formatCompactMoney(c)} para casa: moral e disciplina sobem.`, cost: c },
    ]
  }
  if (mode === 'fans') {
    const cash = useUltrasStore.getState().cash
    const c = Math.round(Math.max(150, Math.min(80000, cash * 0.03)))
    return [
      { id: 'band', label: 'Reforçar o material da bateria', detail: `Gasta ${formatCompactMoney(c)}: união e respeito sobem.`, cost: c },
      { id: 'social', label: 'Doar para ação social', detail: `Gasta ${formatCompactMoney(c)}: imagem e relação com a diretoria sobem.`, cost: c },
    ]
  }
  const p = usePresidentStore.getState()
  const bonus = Math.round(Math.max(1500, Math.min(900000, p.resources.clubVault * 0.015)))
  return [
    { id: 'bicho', label: 'Pagar bicho dobrado', detail: 'Liga o nível máximo de bônus por vitória (sai do cofre a cada rodada).' },
    { id: 'bonus', label: 'Transferir bônus ao elenco', detail: `Paga ${formatCompactMoney(bonus)} do cofre agora: moral do elenco sobe.`, cost: bonus },
    { id: 'aporte', label: 'Aporte do próprio bolso', detail: 'Injeta metade do patrimônio pessoal no cofre do clube.' },
    ...(p.debt > 0 ? [{ id: 'divida', label: 'Amortizar dívida', detail: 'Usa o cofre para reduzir o que o clube deve.' }] : []),
  ]
}

export const runBankShortcut = (id: string): { ok: boolean; message: string } => {
  const mode = phoneModeFor(useSharedStore.getState().screen)
  if (!mode) return { ok: false, message: 'O celular só funciona dentro de um modo.' }
  const phone = usePhoneStore.getState()
  const shortcut = bankShortcuts(mode).find((s) => s.id === id)
  if (!shortcut) return { ok: false, message: 'Atalho indisponível.' }
  if (mode === 'player' || mode === 'fans') {
    const cost = shortcut.cost ?? 0
    const effects: Record<string, PhoneEffect> = {
      physio: { cash: -cost, condition: 8, energy: 5 },
      family: { cash: -cost, mood: 6, discipline: 1 },
      band: { cash: -cost, unity: 4, respect: 1 },
      social: { cash: -cost, image: 5, boardRel: 2 },
    }
    const effect = effects[id]
    if (!effect) return { ok: false, message: 'Atalho indisponível.' }
    if (!canAfford(mode, effect)) return { ok: false, message: 'Saldo insuficiente.' }
    applyEffect(mode, effect, undefined, `Bank: ${shortcut.label}`)
    playSound('coins')
    return { ok: true, message: mode === 'player' ? 'Pago. O corpo e a cabeça agradecem.' : 'Pago. A arquibancada vai sentir a diferença.' }
  }
  const before = balancesFor(mode)
  let result: { ok: boolean; message: string }
  if (id === 'launder') result = whilePhoneApplies(() => useAgentStore.getState().launderManually())
  else if (id === 'lawyers') result = whilePhoneApplies(() => useAgentStore.getState().payLawyers())
  else if (id === 'mimo') {
    const cost = shortcut.cost ?? 0
    const effect: PhoneEffect = { cleanCash: -cost, teamMorale: 5 }
    if (!canAfford('agent', effect)) return { ok: false, message: 'Saldo insuficiente.' }
    applyEffect('agent', effect, undefined, 'Bank: mimo aos atletas')
    return { ok: true, message: 'Presentes entregues. O elenco anda sorrindo mais.' }
  } else if (id === 'bicho') {
    usePresidentStore.getState().setBonusLevel(3)
    return { ok: true, message: 'Bicho dobrado liberado para as próximas rodadas.' }
  } else if (id === 'bonus') {
    const cost = shortcut.cost ?? 0
    const effect: PhoneEffect = { vault: -cost, teamMorale: 6, approval: -1 }
    if (!canAfford('president', effect)) return { ok: false, message: 'Cofre insuficiente.' }
    applyEffect('president', effect, undefined, 'Bank: bônus ao elenco')
    return { ok: true, message: 'Bônus pago. O vestiário amanheceu mais simpático.' }
  } else if (id === 'aporte') result = usePresidentStore.getState().injectPersonal()
  else result = usePresidentStore.getState().payDebt()
  if (result.ok) {
    const after = balancesFor(mode)
    if (Math.abs(after.main - before.main) >= 1) phone.pushLedger({ mode, label: `Bank: ${shortcut.label}`, amount: after.main - before.main, alt: false })
    if (Math.abs(after.alt - before.alt) >= 1) phone.pushLedger({ mode, label: `Bank: ${shortcut.label}`, amount: after.alt - before.alt, alt: true })
    playSound('coins')
  }
  return result
}

// ——— Plantão: posts automáticos ———

const pushNewsFeed = (mode: PhoneMode, headline: string, tone: PhoneTone): void =>
  usePhoneStore.getState().pushFeed({
    mode,
    author: 'Bastidores News',
    handle: '@bastidoresnews',
    text: headline,
    kind: 'oficial',
    tone,
    likes: randInt(20, 900),
  })

const pushRumor = (mode: PhoneMode): void => {
  if (mode === 'player' || mode === 'fans') {
    usePhoneStore.getState().pushFeed({
      mode,
      author: 'Mercado da Bola',
      handle: '@mercadodabola',
      text: pick(mode === 'player' ? LIFE_RUMORS_PLAYER : LIFE_RUMORS_FANS),
      kind: 'rumor',
      tone: 'neutral',
      likes: randInt(10, 600),
    })
    return
  }
  const club = pick(REAL_CLUBS.filter((c) => c.country === 'BRA'))
  usePhoneStore.getState().pushFeed({
    mode,
    author: 'Mercado da Bola',
    handle: '@mercadodabola',
    text: pick(RUMOR_TEMPLATES).replace('{club}', club.name).replace('{pos}', pick(POSITIONS_PT)),
    kind: 'rumor',
    tone: 'neutral',
    likes: randInt(10, 600),
  })
}

// ——— Mensagens espontâneas ———

const pickSubject = (mode: PhoneMode, filter?: (s: PhoneSubject) => boolean): PhoneSubject | undefined => {
  const list = subjectsFor(mode).filter(filter ?? (() => true))
  return list.length ? pick(list) : undefined
}

const nextSpontaneous = (mode: PhoneMode): ThreadDraft | null => {
  const ctx = buildContext(mode)
  if (mode === 'player' || mode === 'fans') {
    const life = { cash: ctx.main, energy: mode === 'player' ? usePlayerCareerStore.getState().status.energia : useUltrasStore.getState().status.energia }
    const makers =
      mode === 'player'
        ? [() => coachTalk(life), () => sponsorPitch(life), nightOutInvite, fanMessage, momCall]
        : [() => boardRequest(life), policeBriefing, () => wingFunding(life), reporterInterview]
    return pick(makers)()
  }
  type Candidate = { weight: number; make: () => ThreadDraft | null }
  const c: Candidate[] = []
  const anyPlayer = pickSubject(mode)
  const fictional = pickSubject(mode, (s) => !s.real)
  if (anyPlayer) c.push({ weight: 3, make: () => raiseRequest({ ...ctx, subject: anyPlayer }, anyPlayer) })
  if (mode === 'president') {
    const bench = pickSubject(mode, (s) => s.starter === false)
    if (bench) c.push({ weight: 3, make: () => benchComplaint(ctx, bench) })
  } else if (anyPlayer) c.push({ weight: 2, make: () => benchComplaint(ctx, anyPlayer) })
  if (fictional) c.push({ weight: 2, make: () => personalProblem(ctx, fictional) })
  if (mode === 'agent') {
    c.push({ weight: 2, make: () => pressTip(ctx, fictional) })
    c.push({ weight: 2, make: () => sideDeal(ctx) })
    if (ctx.risk >= 40) c.push({ weight: 4, make: () => lawyerWarning(ctx) })
  } else {
    c.push({ weight: ctx.approval < 65 ? 4 : 1, make: () => crowdPressure(ctx) })
    c.push({ weight: 2, make: () => councilFavor(ctx) })
    if (ctx.pressure >= 35) c.push({ weight: 4, make: () => pressInterview(ctx) })
    if (ctx.investigation >= 35) c.push({ weight: 4, make: () => lawyerWarning(ctx) })
  }
  const total = c.reduce((sum, x) => sum + x.weight, 0)
  if (total === 0) return null
  let roll = Math.random() * total
  for (const x of c) {
    roll -= x.weight
    if (roll <= 0) return x.make()
  }
  return c[0]?.make() ?? null
}

const sendSpontaneous = (mode: PhoneMode): void => {
  const phone = usePhoneStore.getState()
  const open = phone.threads.filter((t) => t.mode === mode && t.options.length > 0)
  if (open.length >= 4) return
  const draft = nextSpontaneous(mode)
  if (!draft) return
  // Evita dois assuntos iguais de uma vez com o mesmo contato.
  if (open.some((t) => t.contactName === draft.contactName && t.subjectId === draft.subjectId)) return
  phone.pushThread(draft)
  phone.bumpSent()
}

const snapshot = (mode: PhoneMode): PhoneBaseline => {
  const b = balancesFor(mode)
  return {
    at: Date.now(),
    main: b.main,
    alt: b.alt,
    approval: usePresidentStore.getState().resources.approval,
    risk: useAgentStore.getState().resources.risk,
  }
}

/** Relógio do celular: chamado a cada poucos segundos enquanto o jogador está num modo. */
export const phoneTick = (screen: string): void => {
  const phone = usePhoneStore.getState()
  const now = Date.now()
  phone.deliverDue(now)
  const mode = phoneModeFor(screen)
  if (!mode) return
  const base = phone.baselines[mode]
  if (!base || now - base.at > DAY_MS) phone.setBaseline(mode, snapshot(mode))
  const next = phone.nextMessageAt[mode]
  if (next === undefined) {
    phone.setNextMessageAt(mode, now + FIRST_MESSAGE_MS)
    return
  }
  if (now >= next) {
    phone.setNextMessageAt(mode, now + randInt(70_000, 130_000))
    sendSpontaneous(mode)
    if (chance(0.45)) pushRumor(mode)
  }
}

// ——— Ligação com eventos reais do jogo ———

const subjectFor = (mode: PhoneMode, id: string): PhoneSubject | undefined => subjectsFor(mode).find((s) => s.id === id)

let started = false

export const startPhoneEngine = (): (() => void) => {
  if (started) return () => undefined
  started = true
  const phone = () => usePhoneStore.getState()

  // Empresário
  const unsubAgent = useAgentStore.subscribe((s, prev) => {
    if (prev.profile && !s.profile) phone().clearMode('agent')
    if (!s.profile || !prev.profile) return
    const mode: PhoneMode = 'agent'
    for (const offer of s.offers) {
      if (prev.offers.some((o) => o.id === offer.id) || offer.fromUserClub) continue
      const subject = subjectFor(mode, offer.playerId)
      if (!subject) continue
      const ttl = Math.max(20_000, Math.min(offer.expiresAt - Date.now(), 6 * 60_000))
      phone().pushThread(clubOffer(mode, subject, offer.club, offer.fee, offer.id, ttl), `offer-${offer.id}`)
    }
    if (s.stats.raids > prev.stats.raids) {
      phone().pushThread(policeRaid(buildContext(mode)), `raid-${s.stats.raids}`)
      pushNewsFeed(mode, `Operação da PF mira agência de empresário: ${s.profile.agencyName} está no radar.`, 'scandal')
    }
    if (s.stats.suspensions > prev.stats.suspensions) pushNewsFeed(mode, `${s.profile.agentName} é suspenso e o mercado fica sem o seu telefone.`, 'scandal')
    if (s.stats.playersSold > prev.stats.playersSold) pushNewsFeed(mode, 'Venda fechada nos bastidores: a bolsa de apostas já fala em "negócio do ano".', 'good')
    const wasOpen = windowStatus(Date.now() - 1000, prev.cycleAnchor).open
    const isOpen = windowStatus(Date.now(), s.cycleAnchor).open
    if (!wasOpen && isOpen && !s.suspendedUntil && useSharedStore.getState().screen === 'agent') {
      phone().pushThread(windowOpened(buildContext(mode)), `window-${s.seasonIndex}`)
    }
    // Manchetes do jogo viram posts do Plantão.
    const head = s.news[0]
    if (head && head.id !== prev.news[0]?.id) pushNewsFeed(mode, head.headline, head.tone)
    // Extrato: movimentos de dinheiro que vieram de ações do jogador (fora do relógio da renda passiva).
    if (s.lastTick === prev.lastTick) {
      const dClean = s.resources.cleanCash - prev.resources.cleanCash
      const dDirty = s.resources.dirtyCash - prev.resources.dirtyCash
      const label = s.lastResult && s.lastResult !== prev.lastResult ? s.lastResult.text.slice(0, 60) : 'Movimentação da agência'
      if (Math.abs(dClean) >= 50 && phoneApplying === 0) phone().pushLedger({ mode, label, amount: dClean, alt: false })
      if (Math.abs(dDirty) >= 50 && phoneApplying === 0) phone().pushLedger({ mode, label, amount: dDirty, alt: true })
    }
  })

  // Cartola
  const unsubPresident = usePresidentStore.subscribe((s, prev) => {
    if (prev.profile && !s.profile) phone().clearMode('president')
    if (!s.profile || !prev.profile) return
    const mode: PhoneMode = 'president'
    const club = s.profile.clubName
    for (const offer of s.offers) {
      if (prev.offers.some((o) => o.id === offer.id)) continue
      const subject = subjectFor(mode, offer.playerId)
      if (!subject) continue
      phone().pushThread(clubOffer(mode, subject, offer.club, offer.fee, offer.id, 6 * 60_000), `offer-${offer.id}`)
    }
    if (s.lastReport && s.lastReport !== prev.lastReport) {
      const r = s.lastReport
      const result: 'W' | 'D' | 'L' = r.goalsFor > r.goalsAgainst ? 'W' : r.goalsFor < r.goalsAgainst ? 'L' : 'D'
      const score = `${r.goalsFor}x${r.goalsAgainst}`
      phone().pushThread(matchReaction(r.opponent, result, score, buildContext(mode)), `match-${s.totalRounds}`)
      phone().pushFeed({
        mode,
        author: pick(FAN_HANDLES).replace('@', '').replaceAll('_', ' '),
        handle: pick(FAN_HANDLES),
        text: fanReaction(result, club),
        kind: 'torcida',
        tone: result === 'W' ? 'good' : result === 'L' ? 'bad' : 'neutral',
        likes: randInt(5, 1200),
      })
      pushNewsFeed(mode, `${club} ${score} ${r.opponent}: ${result === 'W' ? 'vitória' : result === 'L' ? 'derrota' : 'empate'} na rodada ${r.round}.`, result === 'W' ? 'good' : result === 'L' ? 'bad' : 'neutral')
    }
    for (const crisis of s.crises) {
      if (prev.crises.some((c) => c.uid === crisis.uid)) continue
      const def = getCrisis(crisis.crisisId)
      if (def) phone().pushThread(crisisAlert(def.title), `crisis-${crisis.uid}`)
    }
    if (s.stats.raids > prev.stats.raids) {
      phone().pushThread(policeRaid(buildContext(mode)), `raid-${s.stats.raids}`)
      pushNewsFeed(mode, `Busca e apreensão na sede do ${club}: agentes saem com caixas de documentos.`, 'scandal')
    }
    if (isWindowOpen(s.round) && !isWindowOpen(prev.round) && useSharedStore.getState().screen === 'president') {
      phone().pushThread(windowOpened(buildContext(mode)), `window-${s.season}-${s.round}`)
    }
    const head = s.news[0]
    if (head && head.id !== prev.news[0]?.id) pushNewsFeed(mode, head.headline, head.tone)
  })

  // Modo 3: carreira de jogador
  const unsubPlayer = usePlayerCareerStore.subscribe((s, prev) => {
    if (prev.profile && !s.profile) phone().clearMode('player')
    if (!s.profile || !prev.profile) return
    const mode: PhoneMode = 'player'
    const life = { cash: Math.max(0, s.cash), energy: s.status.energia }
    for (const offer of s.offers) {
      if (prev.offers.some((o) => o.id === offer.id)) continue
      const ttl = Math.max(30_000, Math.min(6 * 60_000, (offer.expiresWeek - s.totalWeeks) * 60_000))
      phone().pushThread(careerOfferAlert(offer.club.name, offer.salary, offer.id, ttl), `offer-${offer.id}`)
    }
    const m = s.lastMatch
    if (m && m.id !== prev.lastMatch?.id) {
      const score = `${m.goalsFor}x${m.goalsAgainst}`
      const result: 'W' | 'D' | 'L' = m.goalsFor > m.goalsAgainst ? 'W' : m.goalsFor < m.goalsAgainst ? 'L' : 'D'
      phone().pushThread(careerMatchReaction(m.opponent.name, m.rating, m.goals, m.assists, score, life), `cmatch-${m.id}`)
      phone().pushFeed({
        mode,
        author: pick(FAN_HANDLES).replace('@', '').replaceAll('_', ' '),
        handle: pick(FAN_HANDLES),
        text: m.rating >= 7.5 ? `Que atuação do camisa ${s.profile.shirtNumber}! Hoje foi de gala.` : m.rating < 6 ? 'Dia apagado, mas todo craque tem o seu.' : 'Jogo regular. Dá pra crescer.',
        kind: 'torcida',
        tone: m.rating >= 7.5 ? 'good' : m.rating < 6 ? 'bad' : 'neutral',
        likes: randInt(5, 1200),
      })
      pushNewsFeed(mode, `${m.competition}: ${score} no ${m.opponent.name} (${result === 'W' ? 'vitória' : result === 'L' ? 'derrota' : 'empate'}).`, result === 'W' ? 'good' : result === 'L' ? 'bad' : 'neutral')
    }
    const head = s.news[0]
    if (head && head.id !== prev.news[0]?.id) pushNewsFeed(mode, head.text, head.tone)
    const dCash = s.cash - prev.cash
    if (Math.abs(dCash) >= 50 && phoneApplying === 0) {
      phone().pushLedger({ mode, label: s.totalWeeks !== prev.totalWeeks ? 'Fechamento da semana' : 'Movimentação da conta', amount: dCash, alt: false })
    }
    if (s.pendingEvent && s.pendingEvent.eventId !== prev.pendingEvent?.eventId) {
      const def = getCareerEvent(s.pendingEvent.eventId)
      if (def) pushNewsFeed(mode, `Nos bastidores: "${def.title}" movimenta a semana.`, 'neutral')
    }
  })

  // Modo 4: torcida organizada
  const unsubFans = useUltrasStore.subscribe((s, prev) => {
    if (prev.leader && !s.leader) phone().clearMode('fans')
    if (!s.leader || !prev.leader) return
    const mode: PhoneMode = 'fans'
    const life = { cash: Math.max(0, s.cash), energy: s.status.energia }
    const m = s.lastMatch
    if (m && m.id !== prev.lastMatch?.id) {
      const opponent = REAL_CLUBS.find((c) => c.id === m.opponentClubId)?.name ?? 'adversário'
      const score = `${m.goalsFor}x${m.goalsAgainst}`
      const result: 'W' | 'D' | 'L' = m.goalsFor > m.goalsAgainst ? 'W' : m.goalsFor < m.goalsAgainst ? 'L' : 'D'
      phone().pushThread(fansMatchReaction(opponent, result, score, life), `fmatch-${m.id}`)
      phone().pushFeed({
        mode,
        author: pick(FAN_HANDLES).replace('@', '').replaceAll('_', ' '),
        handle: pick(FAN_HANDLES),
        text: m.festaSuccess ? 'A festa da organizada foi linda hoje, arrepiou a arquibancada inteira!' : 'A festa podia ter sido melhor, mas a torcida cantou até o fim.',
        kind: 'torcida',
        tone: m.festaSuccess ? 'good' : 'neutral',
        likes: randInt(5, 1200),
      })
      pushNewsFeed(mode, `${m.competition}: ${score} contra ${opponent} com ${m.attendance.toLocaleString('pt-BR')} no estádio.`, result === 'W' ? 'good' : result === 'L' ? 'bad' : 'neutral')
    }
    const head = s.news[0]
    if (head && head.id !== prev.news[0]?.id) pushNewsFeed(mode, head.text, head.tone)
    const dCash = s.cash - prev.cash
    if (Math.abs(dCash) >= 50 && phoneApplying === 0) {
      phone().pushLedger({ mode, label: s.totalWeeks !== prev.totalWeeks ? 'Fechamento da semana' : 'Movimentação do caixa', amount: dCash, alt: false })
    }
    if (s.pendingEvent && s.pendingEvent.eventId !== prev.pendingEvent?.eventId) {
      const def = getUltrasEvent(s.pendingEvent.eventId)
      if (def) phone().pushThread(fansEventAlert(def.title), `fevent-${s.pendingEvent.season}-${s.pendingEvent.week}-${s.pendingEvent.eventId}`)
    }
  })

  // Som e vibração de notificação.
  const unsubRing = usePhoneStore.subscribe((s, prev) => {
    if (s.ring === prev.ring) return
    const hidden = !(s.open && s.app === 'zap')
    if (hidden) playSound('ping')
  })

  return () => {
    unsubAgent()
    unsubPresident()
    unsubPlayer()
    unsubFans()
    unsubRing()
    started = false
  }
}

export const threadsOf = (threads: PhoneThread[], mode: PhoneMode): PhoneThread[] =>
  threads.filter((t) => t.mode === mode).sort((a, b) => b.updatedAt - a.updatedAt)
