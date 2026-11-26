import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { Habit, User, UserData, XP_BY_DIFFICULTY } from './types'
import { demoData, emptyData, uid } from './seed'
import { levelOf, totalXp, isScheduled, dayXp, weekChallenges } from './logic'
import { today } from './date'

const K_USERS = 'hq:users', K_SESSION = 'hq:session', kData = (id: string) => `hq:data:${id}`
const read = <T,>(k: string, fb: T): T => { try { const v = localStorage.getItem(k); return v ? (JSON.parse(v) as T) : fb } catch { return fb } }
const write = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch { /* storage full or blocked */ } }

export async function hashPw(pw: string) {
  const bytes = new TextEncoder().encode('habitquest:' + pw)
  if (globalThis.crypto?.subtle) {
    const buf = await crypto.subtle.digest('SHA-256', bytes)
    return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('')
  }
  let h = 5381; bytes.forEach((b) => { h = (h * 33) ^ b }); return String(h >>> 0)
}

export interface Gain { key: number; habitId: string; xp: number }
interface Ctx {
  user: User | null; data: UserData; xp: number; level: number
  gain: Gain | null; levelUp: number | null; dismissLevelUp: () => void; toast: string | null
  signup: (name: string, email: string, pw: string) => Promise<string | null>
  login: (email: string, pw: string) => Promise<string | null>
  demo: () => void; logout: () => void
  toggle: (habitId: string, date: string) => void
  saveHabit: (h: Omit<Habit, 'id' | 'createdAt'> & { id?: string }) => void
  deleteHabit: (id: string) => void
  claim: (id: string) => void
  addFriend: (id: string) => void; removeFriend: (id: string) => void
  addTemplates: (idx: number[]) => void
  resetData: () => void
}
const C = createContext<Ctx>(null as unknown as Ctx)
export const useStore = () => useContext(C)

export function Store({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    const id = read<string | null>(K_SESSION, null)
    return id ? read<User[]>(K_USERS, []).find((u) => u.id === id) || null : null
  })
  const [data, setData] = useState<UserData>(() => (user ? read(kData(user.id), emptyData()) : emptyData()))
  const [gain, setGain] = useState<Gain | null>(null)
  const [levelUp, setLevelUp] = useState<number | null>(null)
  const [toast, setToast] = useState<string | null>(null)

  useEffect(() => { if (user) write(kData(user.id), data) }, [user, data])
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(null), 2600); return () => clearTimeout(t) }, [toast])

  const open = (u: User, d?: UserData) => { write(K_SESSION, u.id); setUser(u); setData(d || read(kData(u.id), emptyData())) }

  const signup: Ctx['signup'] = async (name, email, pw) => {
    const users = read<User[]>(K_USERS, [])
    if (users.some((u) => u.email.toLowerCase() === email.toLowerCase())) return 'An account with this email already exists.'
    const u: User = { id: uid(), name: name.trim(), email: email.trim(), hash: await hashPw(pw), handle: '@' + name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '.').replace(/^\.|\.$/g, ''), createdAt: today() }
    write(K_USERS, [...users, u]); write(kData(u.id), emptyData()); open(u, emptyData()); return null
  }
  const login: Ctx['login'] = async (email, pw) => {
    const u = read<User[]>(K_USERS, []).find((x) => x.email.toLowerCase() === email.trim().toLowerCase())
    if (!u || u.hash !== (await hashPw(pw))) return 'Email or password is incorrect.'
    open(u); return null
  }
  const demo = () => {
    const users = read<User[]>(K_USERS, [])
    let u = users.find((x) => x.id === 'demo')
    if (!u) { u = { id: 'demo', name: 'Demo Hero', email: 'demo@habitquest.app', hash: '', handle: '@demo.hero', createdAt: today() }; write(K_USERS, [...users, u]) }
    const d = demoData(); write(kData('demo'), d); open(u, d)
  }
  const logout = () => { try { localStorage.removeItem(K_SESSION) } catch { /* ignore */ } setUser(null); setData(emptyData()) }

  const toggle: Ctx['toggle'] = useCallback((habitId, date) => {
    if (date > today()) return
    setData((d) => {
      const cur = d.log[date] || []
      const on = cur.includes(habitId)
      const next = { ...d, log: { ...d.log, [date]: on ? cur.filter((x) => x !== habitId) : [...cur, habitId] } }
      if (!next.log[date].length) delete next.log[date]
      if (!on) {
        const h = d.habits.find((x) => x.id === habitId)
        const before = levelOf(totalXp(d)), after = levelOf(totalXp(next))
        const earned = dayXp(next, date) - dayXp(d, date)
        setGain({ key: Date.now(), habitId, xp: earned || (h ? XP_BY_DIFFICULTY[h.difficulty] : 0) })
        if (after > before) setLevelUp(after)
      }
      return next
    })
  }, [])

  const saveHabit: Ctx['saveHabit'] = (h) => setData((d) => {
    if (h.id) return { ...d, habits: d.habits.map((x) => (x.id === h.id ? { ...x, ...h, id: x.id } : x)) }
    return { ...d, habits: [...d.habits, { ...h, id: uid(), createdAt: today() }] }
  })
  const deleteHabit = (id: string) => setData((d) => {
    const log: Record<string, string[]> = {}
    Object.entries(d.log).forEach(([k, v]) => { const f = v.filter((x) => x !== id); if (f.length) log[k] = f })
    return { ...d, habits: d.habits.filter((h) => h.id !== id), log }
  })
  const addTemplates = (idx: number[]) => setData((d) => ({ ...d, habits: [...d.habits, ...idx.map((i) => ({ ...TEMPLATES_REF()[i], id: uid(), createdAt: today() }))] }))
  const claim = (id: string) => setData((d) => {
    if (d.claimed.includes(id)) return d
    const c = weekChallenges(d).find((x) => x.id === id)
    if (!c || c.progress < c.target) return d
    const next = { ...d, claimed: [...d.claimed, id] }
    const before = levelOf(totalXp(d)), after = levelOf(totalXp(next))
    setToast(`+${c.reward} XP: ${c.title} claimed`)
    if (after > before) setLevelUp(after)
    return next
  })
  const addFriend = (id: string) => setData((d) => (d.friends.includes(id) ? d : { ...d, friends: [...d.friends, id] }))
  const removeFriend = (id: string) => setData((d) => ({ ...d, friends: d.friends.filter((x) => x !== id) }))
  const resetData = () => { setData(emptyData()); setToast('Your data was reset') }

  const xp = useMemo(() => totalXp(data), [data])
  const value: Ctx = {
    user, data, xp, level: levelOf(xp), gain, levelUp, dismissLevelUp: () => setLevelUp(null), toast,
    signup, login, demo, logout, toggle, saveHabit, deleteHabit, claim, addFriend, removeFriend, addTemplates, resetData,
  }
  void isScheduled
  return <C.Provider value={value}>{children}</C.Provider>
}
import { TEMPLATES } from './seed'
const TEMPLATES_REF = () => TEMPLATES
