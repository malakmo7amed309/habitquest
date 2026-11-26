import { addDays, today } from './date'
import { Habit, UserData } from './types'
import { isScheduled, levelOf, totalXp, xpAtLevel } from './logic'
import { DEFAULT_FRIENDS } from './friends'

export const TEMPLATES: Omit<Habit, 'id' | 'createdAt'>[] = [
  { name: 'Morning workout', icon: 'Dumbbell', color: '#b4f34d', days: [0, 1, 2, 3, 4], difficulty: 'hard' },
  { name: 'Read 20 pages', icon: 'BookOpen', color: '#38bdf8', days: [0, 1, 2, 3, 4, 5, 6], difficulty: 'medium' },
  { name: 'Drink 2L water', icon: 'Droplets', color: '#2dd4bf', days: [0, 1, 2, 3, 4, 5, 6], difficulty: 'easy' },
  { name: 'Meditate 10 min', icon: 'Brain', color: '#8b5cf6', days: [0, 1, 2, 3, 4, 5, 6], difficulty: 'easy' },
  { name: 'Write in journal', icon: 'PenLine', color: '#fbbf24', days: [0, 2, 4, 6], difficulty: 'medium' },
  { name: 'Lights out by 11', icon: 'Moon', color: '#fb7185', days: [0, 1, 2, 3, 4, 5, 6], difficulty: 'medium' },
]
let n = 0
export const uid = () => `${Date.now().toString(36)}${(n++).toString(36)}${Math.random().toString(36).slice(2, 6)}`
export const emptyData = (): UserData => ({ habits: [], log: {}, claimed: [], friends: [...DEFAULT_FRIENDS], bonus: 0 })

function prng(seed: number) { return () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296 } }

/** Demo account: 10 weeks of history so charts, calendar and streaks look real. */
export function demoData(): UserData {
  const start = addDays(today(), -70)
  const habits: Habit[] = TEMPLATES.map((t, i) => ({ ...t, id: `demo-${i}`, createdAt: start }))
  const r = prng(42)
  const log: Record<string, string[]> = {}
  for (let i = 70; i >= 1; i--) {
    const date = addDays(today(), -i)
    const trend = 0.55 + (70 - i) / 70 * 0.38
    const done = habits.filter((h) => isScheduled(h, date) && r() < trend).map((h) => h.id)
    if (done.length) log[date] = done
  }
  // make sure the last 2 days are clean
  for (let i = 2; i >= 1; i--) {
    const date = addDays(today(), -i)
    log[date] = habits.filter((h) => isScheduled(h, date)).map((h) => h.id)
  }
  const d: UserData = { habits, log, claimed: [], friends: [...DEFAULT_FRIENDS], bonus: 0 }
  // welcome bonus lands the hero just short of the next level
  const xp = totalXp(d), lvl = levelOf(xp)
  d.bonus = Math.max(0, xpAtLevel(lvl + 1) - 45 - xp)
  return d
}
