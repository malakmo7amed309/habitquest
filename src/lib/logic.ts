import { addDays, diffDays, dow, parse, today, weekDays, weekStart } from './date'
import { Habit, UserData, XP_BY_DIFFICULTY, PERFECT_DAY_BONUS } from './types'

export const isScheduled = (h: Habit, date: string) => h.days.includes(dow(date)) && date >= h.createdAt
export const scheduledOn = (d: UserData, date: string) => d.habits.filter((h) => isScheduled(h, date))
export const doneOn = (d: UserData, date: string) => d.habits.filter((h) => (d.log[date] || []).includes(h.id))
export const isPerfect = (d: UserData, date: string) => {
  const s = scheduledOn(d, date)
  return s.length > 0 && s.every((h) => (d.log[date] || []).includes(h.id))
}
export const dayXp = (d: UserData, date: string) =>
  doneOn(d, date).reduce((a, h) => a + XP_BY_DIFFICULTY[h.difficulty], 0) + (isPerfect(d, date) ? PERFECT_DAY_BONUS : 0)

export const claimedBonus = (d: UserData) => d.claimed.reduce((a, id) => a + (REWARDS[id.split(':')[1]] || 0), 0)
export const totalXp = (d: UserData) =>
  Object.keys(d.log).reduce((a, date) => a + dayXp(d, date), 0) + claimedBonus(d) + d.bonus

export const xpAtLevel = (n: number) => 50 * n * (n - 1)
export const levelOf = (xp: number) => Math.floor((1 + Math.sqrt(1 + xp / 12.5)) / 2)
export const TITLES = ['Newcomer', 'Apprentice', 'Adventurer', 'Ranger', 'Knight', 'Champion', 'Hero', 'Legend']
export const titleOf = (lvl: number) => TITLES[Math.min(TITLES.length - 1, Math.floor((lvl - 1) / 2))]
export const levelProgress = (xp: number) => {
  const l = levelOf(xp), a = xpAtLevel(l), b = xpAtLevel(l + 1)
  return { level: l, into: xp - a, need: b - a, pct: (xp - a) / (b - a), next: b - xp }
}

/** Streak of consecutive scheduled days completed, ending today (today may still be pending). */
export function habitStreak(d: UserData, h: Habit, upTo = today()) {
  let cur = 0, best = 0, run = 0
  const start = h.createdAt
  for (let date = start; date <= upTo; date = addDays(date, 1)) {
    if (!isScheduled(h, date)) continue
    if ((d.log[date] || []).includes(h.id)) { run++; best = Math.max(best, run) }
    else if (date !== upTo) run = 0
  }
  // current: walk back from upTo
  let date = upTo
  let first = true
  while (date >= start) {
    if (isScheduled(h, date)) {
      if ((d.log[date] || []).includes(h.id)) cur++
      else if (!first) break
    }
    first = false
    date = addDays(date, -1)
    if (diffDays(upTo, date) > 800) break
  }
  return { current: cur, best }
}

export function overallStreak(d: UserData, upTo = today()) {
  let cur = 0, date = upTo, first = true
  for (let i = 0; i < 800; i++) {
    const sched = scheduledOn(d, date)
    if (sched.length) {
      const any = doneOn(d, date).length > 0
      if (any) cur++
      else if (!first) break
    }
    first = false
    date = addDays(date, -1)
  }
  let best = 0, run = 0
  const dates = Object.keys(d.log).sort()
  if (dates.length) {
    for (let x = dates[0]; x <= upTo; x = addDays(x, 1)) {
      if (!scheduledOn(d, x).length) continue
      if (doneOn(d, x).length) { run++; best = Math.max(best, run) } else if (x !== upTo) run = 0
    }
  }
  return { current: cur, best: Math.max(best, cur) }
}

export const ratio = (d: UserData, date: string) => {
  const s = scheduledOn(d, date)
  if (!s.length) return null
  return doneOn(d, date).filter((h) => isScheduled(h, date)).length / s.length
}

export const weeklyXp = (d: UserData, ref = today()) => weekDays(ref).reduce((a, x) => a + (x <= today() ? dayXp(d, x) : 0), 0)

/* ---------- weekly challenges ---------- */
export const REWARDS: Record<string, number> = { warrior: 60, perfect: 80, hard: 50, days: 40, weekend: 30 }
export interface Challenge { id: string; key: string; title: string; desc: string; target: number; progress: number; reward: number; icon: string }
export function weekChallenges(d: UserData, ref = today()): Challenge[] {
  const ws = weekStart(ref), days = weekDays(ref).filter((x) => x <= today())
  const all = weekDays(ref)
  const checkins = all.reduce((a, x) => a + doneOn(d, x).length, 0)
  const perfect = days.filter((x) => isPerfect(d, x)).length
  const hard = all.reduce((a, x) => a + doneOn(d, x).filter((h) => h.difficulty === 'hard').length, 0)
  const activeDays = all.filter((x) => doneOn(d, x).length > 0).length
  const sat = doneOn(d, all[5]).length > 0, sun = doneOn(d, all[6]).length > 0
  const pool: Omit<Challenge, 'id'>[] = [
    { key: 'warrior', title: 'Weekly Warrior', desc: 'Complete 15 habit check-ins this week', target: 15, progress: checkins, reward: REWARDS.warrior, icon: 'Swords' },
    { key: 'perfect', title: 'Perfect Run', desc: 'Finish every scheduled habit on 3 days', target: 3, progress: perfect, reward: REWARDS.perfect, icon: 'Crown' },
    { key: 'hard', title: 'Hard Mode', desc: 'Complete 5 hard habits', target: 5, progress: hard, reward: REWARDS.hard, icon: 'Flame' },
    { key: 'days', title: 'Show Up', desc: 'Check in on 5 different days', target: 5, progress: activeDays, reward: REWARDS.days, icon: 'CalendarCheck' },
    { key: 'weekend', title: 'Weekend Finisher', desc: 'Complete a habit on both Saturday and Sunday', target: 2, progress: (sat ? 1 : 0) + (sun ? 1 : 0), reward: REWARDS.weekend, icon: 'PartyPopper' },
  ]
  const wk = Math.floor(parse(ws).getTime() / (7 * 86400000))
  const picks = [0, 1, 2].map((i) => pool[(wk + i * 2) % pool.length])
  return picks.map((p) => ({ ...p, id: `${ws}:${p.key}`, progress: Math.min(p.progress, p.target) }))
}

/* ---------- stats ---------- */
export function lastDays(n: number, ref = today()) { return Array.from({ length: n }, (_, i) => addDays(ref, i - n + 1)) }
export function weeklyRates(d: UserData, weeks = 10, ref = today()) {
  return Array.from({ length: weeks }, (_, i) => {
    const ws = addDays(weekStart(ref), (i - weeks + 1) * 7)
    let s = 0, c = 0
    weekDays(ws).forEach((x) => { if (x > ref) return; const sc = scheduledOn(d, x); s += sc.length; c += doneOn(d, x).filter((h) => isScheduled(h, x)).length })
    return { week: ws, rate: s ? c / s : 0, done: c, xp: weekDays(ws).reduce((a, x) => a + (x <= ref ? dayXp(d, x) : 0), 0) }
  })
}
export function habitRate(d: UserData, h: Habit, days = 30, ref = today()) {
  let s = 0, c = 0
  lastDays(days, ref).forEach((x) => { if (isScheduled(h, x)) { s++; if ((d.log[x] || []).includes(h.id)) c++ } })
  return s ? c / s : 0
}
export function weekdayBreakdown(d: UserData, ref = today()) {
  const tot = Array(7).fill(0), sch = Array(7).fill(0)
  lastDays(90, ref).forEach((x) => { const i = dow(x); const sc = scheduledOn(d, x); sch[i] += sc.length; tot[i] += doneOn(d, x).length })
  return tot.map((t, i) => (sch[i] ? t / sch[i] : 0))
}
export const totalCheckins = (d: UserData) => Object.values(d.log).reduce((a, x) => a + x.length, 0)
