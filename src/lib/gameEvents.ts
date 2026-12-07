import { ACHIEVEMENTS } from '../data/shared/achievements'
import { selectAgentPersisted, useAgentStore } from '../stores/agentStore'
import { selectPresidentPersisted, usePresidentStore } from '../stores/presidentStore'
import { useSharedStore } from '../stores/sharedStore'
import { useToastStore } from '../stores/toastStore'
import { WINDOW_CYCLE_SECONDS, WINDOW_OPEN_SECONDS } from './agentEngine'
import { playSound } from './audio'
import { maybeOfferFromOwnClub } from './crossMode'

const checkAchievements = (silent: boolean): void => {
  const ctx = {
    agent: selectAgentPersisted(useAgentStore.getState()),
    president: selectPresidentPersisted(usePresidentStore.getState()),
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

/** Liga conquistas e efeitos sonoros aos eventos das stores. Chamado uma vez pelo App. */
export const startGameEvents = (): (() => void) => {
  if (started) return () => undefined
  started = true
  checkAchievements(true)

  const unsubAgent = useAgentStore.subscribe((s, prev) => {
    if (s.lastResult && s.lastResult !== prev.lastResult) playSound(s.lastResult.success ? 'coins' : 'boo')
    if (s.stats.playersSold > prev.stats.playersSold || s.stats.windowSales > prev.stats.windowSales) playSound('coins')
    if (s.stats.suspensions > prev.stats.suspensions) playSound('camera')
    if (s.stats.playersSigned > prev.stats.playersSigned) playSound('camera')
    if (s.seasonIndex > prev.seasonIndex) {
      const windowEnds = s.cycleAnchor + (s.seasonIndex * WINDOW_CYCLE_SECONDS + WINDOW_OPEN_SECONDS) * 1000
      if (windowEnds > Date.now()) maybeOfferFromOwnClub(windowEnds)
    }
    checkAchievements(false)
  })

  const unsubPresident = usePresidentStore.subscribe((s, prev) => {
    if (s.lastReport && s.lastReport !== prev.lastReport) {
      const r = s.lastReport
      playSound('whistle')
      window.setTimeout(
        () => playSound(r.goalsFor > r.goalsAgainst ? 'cheer' : r.goalsFor < r.goalsAgainst ? 'boo' : 'click'),
        550,
      )
    }
    if (s.crises.length > prev.crises.length) playSound('camera')
    if (s.stats.titles > prev.stats.titles || s.stats.promotions > prev.stats.promotions) playSound('fanfare')
    checkAchievements(false)
  })

  return () => {
    unsubAgent()
    unsubPresident()
    started = false
  }
}
