import { ACHIEVEMENTS } from '../data/shared/achievements'
import { selectAgentPersisted, useAgentStore } from '../stores/agentStore'
import { selectPresidentPersisted, usePresidentStore } from '../stores/presidentStore'
import { selectPlayerPersisted, usePlayerCareerStore } from '../stores/playerCareerStore'
import { selectUltrasPersisted, useUltrasStore } from '../stores/ultrasStore'
import { useSharedStore } from '../stores/sharedStore'
import { useToastStore } from '../stores/toastStore'
import { recentPointer, trackPointer, useFeedbackStore, type HeadlineFlash } from '../stores/feedbackStore'
import type { AccentColor } from '../types/game'
import { WINDOW_CYCLE_SECONDS, WINDOW_OPEN_SECONDS, windowStatus } from './agentEngine'
import { formatCompactMoney } from './format'
import { isWindowOpen } from './presidentEngine'
import { playSound } from './audio'
import { maybeOfferFromOwnClub } from './crossMode'
import { shakeScreen } from './screenFx'

const checkAchievements = (silent: boolean): void => {
  const ctx = {
    agent: selectAgentPersisted(useAgentStore.getState()),
    president: selectPresidentPersisted(usePresidentStore.getState()),
    player: selectPlayerPersisted(usePlayerCareerStore.getState()),
    ultras: selectUltrasPersisted(useUltrasStore.getState()),
  }
  const shared = useSharedStore.getState()
  for (const a of ACHIEVEMENTS) {
    if (shared.achievements[a.id] || !a.check(ctx)) continue
    if (useSharedStore.getState().unlockAchievement(a.id) && !silent) {
      useToastStore.getState().push({ kind: 'achievement', title: `Conquista: ${a.name}`, message: a.description })
      playSound('fanfare')
    }
  }
}

let started = false

type FloatSpec = { key: string; label: string; accent: AccentColor; money?: boolean; invert?: boolean; suffix?: string }

/** Diferenças relevantes entre dois estados de recursos, como textos flutuantes. */
const floatsFor = <T extends object>(prev: T, next: T, specs: FloatSpec[]): { text: string; accent: AccentColor }[] => {
  const out: { text: string; accent: AccentColor }[] = []
  for (const spec of specs) {
    const a = (prev as Record<string, unknown>)[spec.key]
    const b = (next as Record<string, unknown>)[spec.key]
    if (typeof a !== 'number' || typeof b !== 'number') continue
    const delta = b - a
    if (Math.abs(delta) < (spec.money ? 1 : 0.5)) continue
    const sign = delta > 0 ? '+' : '−'
    const amount = spec.money ? formatCompactMoney(Math.abs(delta)) : `${Math.round(Math.abs(delta))}${spec.suffix ?? ''}`
    const good = spec.invert ? delta < 0 : delta > 0
    out.push({ text: `${sign}${amount} ${spec.label}`.trim(), accent: good ? spec.accent : 'crisis' })
  }
  return out
}

const AGENT_FLOATS: FloatSpec[] = [
  { key: 'cleanCash', label: '', accent: 'money', money: true },
  { key: 'dirtyCash', label: 'Caixa 2', accent: 'gold', money: true },
  { key: 'energy', label: 'Energia', accent: 'vip' },
  { key: 'risk', label: 'Risco', accent: 'money', invert: true, suffix: '%' },
  { key: 'prestige', label: 'XP', accent: 'gold' },
]

const PRESIDENT_FLOATS: FloatSpec[] = [
  { key: 'clubVault', label: 'Cofre', accent: 'money', money: true },
  { key: 'personalWealth', label: 'Patrimônio', accent: 'gold', money: true },
  { key: 'politicalEnergy', label: 'Política', accent: 'vip' },
  { key: 'approval', label: 'Aprovação', accent: 'money', suffix: '%' },
  { key: 'investigation', label: 'PF', accent: 'money', invert: true, suffix: '%' },
]

/** Números flutuantes só para mudanças que vieram de um toque do jogador agora há pouco. */
const spawnFloats = (items: { text: string; accent: AccentColor }[]): void => {
  if (items.length === 0) return
  const at = recentPointer()
  if (!at) return
  const x = Math.min(window.innerWidth - 80, Math.max(80, at.x))
  useFeedbackStore.getState().pushFloat(items, { x, y: at.y })
}

const flash = (f: Omit<HeadlineFlash, 'id'>): void => useFeedbackStore.getState().pushFlash(f)

let agentWindowWasOpen: boolean | null = null

/** Liga conquistas e efeitos sonoros aos eventos das stores. Chamado uma vez pelo App. */
export const startGameEvents = (): (() => void) => {
  if (started) return () => undefined
  started = true
  checkAchievements(true)
  const stopPointer = trackPointer()

  const unsubAgent = useAgentStore.subscribe((s, prev) => {
    // Tick do relógio: só a janela de transferências interessa aqui; o resto é renda passiva.
    if (s.profile) {
      const open = windowStatus(Date.now(), s.cycleAnchor).open
      if (agentWindowWasOpen === false && open && !s.suspendedUntil) {
        flash({
          style: 'urgente',
          kicker: 'Janela de transferências',
          headline: 'A janela abriu! Clubes com dinheiro na mão',
          sub: 'Vendas, subidas de região e propostas liberadas por tempo limitado.',
          tone: 'good',
        })
      }
      agentWindowWasOpen = open
    } else agentWindowWasOpen = null
    if (s.lastTick === prev.lastTick && s.profile && prev.profile) spawnFloats(floatsFor(prev.resources, s.resources, AGENT_FLOATS))
    if (s.stats.raids > prev.stats.raids) {
      flash({
        style: 'urgente',
        kicker: 'Operação da PF',
        headline: 'Polícia Federal bate na porta da agência',
        sub: 'Agentes saem com malotes do Caixa 2. O telefone do advogado não para de tocar.',
        tone: 'bad',
      })
    }
    if (s.stats.suspensions > prev.stats.suspensions && s.profile) {
      flash({
        style: 'jornal',
        kicker: 'Escândalo no mercado',
        headline: `${s.profile.agentName} é suspenso pela FIFA`,
        sub: `Investigação expõe a ${s.profile.agencyName}. Empresário fica fora das negociações e os clubes fogem do telefone.`,
        tone: 'bad',
      })
    }
    if (s.lastResult && s.lastResult !== prev.lastResult) playSound(s.lastResult.success ? 'coins' : 'boo')
    if (s.stats.playersSold > prev.stats.playersSold || s.stats.windowSales > prev.stats.windowSales) playSound('coins')
    if (s.stats.suspensions > prev.stats.suspensions) playSound('camera')
    if (s.stats.raids > prev.stats.raids || s.stats.suspensions > prev.stats.suspensions) shakeScreen(1.2)
    if (s.stats.playersSigned > prev.stats.playersSigned) playSound('camera')
    if (s.seasonIndex > prev.seasonIndex) {
      const windowEnds = s.cycleAnchor + (s.seasonIndex * WINDOW_CYCLE_SECONDS + WINDOW_OPEN_SECONDS) * 1000
      if (windowEnds > Date.now()) maybeOfferFromOwnClub(windowEnds)
    }
    checkAchievements(false)
  })

  const unsubPresident = usePresidentStore.subscribe((s, prev) => {
    if (s.profile && prev.profile) spawnFloats(floatsFor(prev.resources, s.resources, PRESIDENT_FLOATS))
    const club = s.profile?.clubName ?? 'O clube'
    if (s.profile && prev.profile && s.round !== prev.round && isWindowOpen(s.round) && !isWindowOpen(prev.round)) {
      flash({
        style: 'urgente',
        kicker: 'Janela de transferências',
        headline: 'Mercado aberto: hora de reforçar o elenco',
        sub: 'Contratações e vendas liberadas até o fechamento da janela.',
        tone: 'good',
      })
    }
    if (s.gameOver && s.gameOver !== prev.gameOver && s.profile) {
      const covers = {
        impeachment: {
          kicker: 'Impeachment',
          headline: `Conselho derruba ${s.profile.presidentName}`,
          sub: `Em sessão tumultuada, conselheiros do ${club} aprovam o afastamento do presidente. Torcida comemora na porta da sede.`,
        },
        prisao: {
          kicker: 'Operação da PF',
          headline: `Presidente do ${club} é preso`,
          sub: 'Investigação chega ao gabinete. Dirigente sai de camburão e o vice assume com promessa de "transparência total".',
        },
        saf: {
          kicker: 'Venda do clube',
          headline: `${club} vira SAF`,
          sub: 'Investidores assumem o futebol. O ex-presidente sai com o cheque e com a fama de quem vendeu a história.',
        },
      } as const
      flash({ style: 'jornal', tone: 'bad', ...covers[s.gameOver] })
    } else if (s.stats.raids > prev.stats.raids) {
      flash({
        style: 'urgente',
        kicker: 'Operação da PF',
        headline: `Busca e apreensão na sede do ${club}`,
        sub: 'Agentes levam computadores e a agenda do presidente.',
        tone: 'bad',
      })
    }
    const cupWins: [keyof typeof s.stats, string][] = [
      ['libertadores', 'Libertadores'],
      ['copasDoBrasil', 'Copa do Brasil'],
      ['estaduais', 'Estadual'],
      ['titles', 'Campeonato'],
    ]
    for (const [key, name] of cupWins) {
      if (s.stats[key] > prev.stats[key]) {
        flash({
          style: 'jornal',
          kicker: `Título · ${name}`,
          headline: `${club} é campeão!`,
          sub: `A taça vai para a sala de troféus e a festa toma a cidade. Nos bastidores, o presidente já fala em reeleição.`,
          tone: 'good',
        })
        break
      }
    }
    if (s.stats.promotions > prev.stats.promotions && s.stats.titles === prev.stats.titles) {
      flash({
        style: 'jornal',
        kicker: 'Acesso garantido',
        headline: `${club} sobe de divisão!`,
        sub: 'Elenco, comissão e diretoria dividem os méritos. A cota de TV agradece.',
        tone: 'good',
      })
    }
    const newSaf = s.crises.find((c) => c.crisisId === 'proposta-saf' && !prev.crises.some((p) => p.uid === c.uid))
    if (newSaf) {
      flash({
        style: 'urgente',
        kicker: 'Proposta de SAF',
        headline: `Fundo estrangeiro quer comprar o ${club}`,
        sub: 'A proposta está na mesa do Gabinete. Conselho e torcida já se dividem.',
        tone: 'neutral',
      })
    }
    if (s.lastReport && s.lastReport !== prev.lastReport) {
      const r = s.lastReport
      playSound('whistle')
      window.setTimeout(
        () => playSound(r.goalsFor > r.goalsAgainst ? 'cheer' : r.goalsFor < r.goalsAgainst ? 'boo' : 'click'),
        550,
      )
    }
    if (s.crises.length > prev.crises.length) playSound('camera')
    if (s.stats.raids > prev.stats.raids || (s.gameOver && !prev.gameOver)) shakeScreen(1.4)
    else if (s.crises.length > prev.crises.length) shakeScreen(0.5)
    else if (s.lastReport && s.lastReport !== prev.lastReport && s.lastReport.goalsFor < s.lastReport.goalsAgainst && s.lastReport.goalsAgainst - s.lastReport.goalsFor >= 3) shakeScreen(0.8)
    if (s.stats.titles > prev.stats.titles || s.stats.promotions > prev.stats.promotions) playSound('fanfare')
    checkAchievements(false)
  })

  const PLAYER_FLOATS: FloatSpec[] = [
    { key: 'cash', label: '', accent: 'money', money: true },
    { key: 'energia', label: 'Energia', accent: 'vip' },
    { key: 'fama', label: 'Fama', accent: 'gold' },
    { key: 'moral', label: 'Moral', accent: 'money' },
  ]
  const unsubPlayer = usePlayerCareerStore.subscribe((s, prev) => {
    if (s.profile && prev.profile) {
      spawnFloats(floatsFor({ cash: prev.cash, ...prev.status }, { cash: s.cash, ...s.status }, PLAYER_FLOATS))
      const name = s.profile.nickname
      if (s.lastMatch && s.lastMatch !== prev.lastMatch) {
        const m = s.lastMatch
        playSound('whistle')
        window.setTimeout(() => playSound(m.goals > 0 || m.goalsFor > m.goalsAgainst ? 'cheer' : m.goalsFor < m.goalsAgainst ? 'boo' : 'click'), 550)
      }
      if (s.contract && s.contract.club.id !== prev.contract?.club.id) {
        playSound('camera')
        flash({
          style: 'jornal',
          kicker: s.contract.loanFrom ? 'Empréstimo' : prev.tier === 'varzea' ? 'Aprovado na peneira' : 'Mercado da bola',
          headline: `${name} é do ${s.contract.club.name}`,
          sub: prev.tier === 'varzea' ? 'Do terrão para o alojamento: a família chora na porta do CT.' : 'Apresentação com camisa nova, foto com a diretoria e entrevista coletiva.',
          tone: 'good',
        })
      }
      if (s.nationalTeam.caps > prev.nationalTeam.caps) {
        playSound('fanfare')
        flash({ style: 'urgente', kicker: 'Seleção Brasileira', headline: `${name} é convocado!`, sub: 'O nome dele aparece na lista e o bairro inteiro solta rojão.', tone: 'good' })
      }
      if (s.retired && !prev.retired) {
        flash({ style: 'jornal', kicker: 'Fim de uma era', headline: `${name} pendura as chuteiras`, sub: 'Jogo de despedida, faixa na arquibancada e lágrimas no gramado.', tone: 'neutral' })
      }
      if (s.pendingEvent && !prev.pendingEvent) playSound('camera')
    }
    checkAchievements(false)
  })

  const ULTRAS_FLOATS: FloatSpec[] = [
    { key: 'cash', label: '', accent: 'money', money: true },
    { key: 'respeito', label: 'Respeito', accent: 'gold' },
    { key: 'festa', label: 'Festa', accent: 'vip' },
    { key: 'calor', label: 'Calor', accent: 'crisis' },
  ]
  const unsubUltras = useUltrasStore.subscribe((s, prev) => {
    if (s.group && prev.group) {
      spawnFloats(floatsFor({ cash: prev.cash, ...prev.status }, { cash: s.cash, ...s.status }, ULTRAS_FLOATS))
      if (s.lastMatch && s.lastMatch !== prev.lastMatch) {
        const m = s.lastMatch
        playSound('whistle')
        window.setTimeout(() => playSound(m.festaSuccess || m.goalsFor > m.goalsAgainst ? 'cheer' : m.goalsFor < m.goalsAgainst ? 'boo' : 'click'), 550)
      }
      if (s.sanctions.length > prev.sanctions.length) {
        playSound('boo')
        flash({ style: 'urgente', kicker: 'Sanção na arquibancada', headline: `${s.group.name} é punida`, sub: 'A fiscalização apertou o cerco: material, setor ou caravana podem ficar bloqueados.', tone: 'bad' })
      }
      if (s.rank !== prev.rank && s.members > prev.members) {
        playSound('fanfare')
        flash({ style: 'jornal', kicker: 'Subiu de patamar', headline: `${s.group.name} cresce na arquibancada`, sub: 'Mais gente na sede, mais faixa no alambrado e a diretoria atendendo o telefone.', tone: 'good' })
      }
      if (s.pendingEvent && !prev.pendingEvent) playSound('camera')
    }
    checkAchievements(false)
  })

  return () => {
    unsubUltras()
    stopPointer()
    unsubAgent()
    unsubPresident()
    unsubPlayer()
    started = false
  }
}
