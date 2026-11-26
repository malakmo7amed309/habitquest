import { addDays, dow, today, weekStart } from './date'
export interface Friend { id: string; name: string; handle: string; color: string; pace: number; base: number }
export const FRIENDS: Friend[] = [
  { id: 'f1', name: 'Nora Hale', handle: '@nora.h', color: '#fb7185', pace: 24, base: 2650 },
  { id: 'f2', name: 'Kai Mercer', handle: '@kaimerc', color: '#38bdf8', pace: 19, base: 1900 },
  { id: 'f3', name: 'Sana Idris', handle: '@sanai', color: '#fbbf24', pace: 28, base: 3400 },
  { id: 'f4', name: 'Leo Brandt', handle: '@leobrandt', color: '#2dd4bf', pace: 14, base: 980 },
  { id: 'f5', name: 'Mira Vance', handle: '@miravance', color: '#f472b6', pace: 21, base: 2100 },
  { id: 'f6', name: 'Theo Park', handle: '@theopark', color: '#b4f34d', pace: 17, base: 1420 },
]
export const DEFAULT_FRIENDS = ['f1', 'f2', 'f3', 'f4']
function rnd(seed: string) { let h = 2166136261; for (const c of seed) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619) } return ((h >>> 0) % 1000) / 1000 }
/** Deterministic weekly XP for a sample friend, growing through the week. */
export function friendWeekXp(f: Friend, ref = today()) {
  const ws = weekStart(ref)
  let t = 0
  for (let i = 0; i <= dow(ref); i++) t += Math.round(f.pace * (0.5 + rnd(f.id + addDays(ws, i)) * 1.1))
  return t
}
export const friendAllXp = (f: Friend, ref = today()) => f.base + friendWeekXp(f, ref)
