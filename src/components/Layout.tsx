import { AnimatePresence, motion } from 'framer-motion'
import { BarChart3, CalendarDays, Flame, ListChecks, LayoutDashboard, Swords, Users, UserRound, Zap } from 'lucide-react'
import { NavLink, Outlet } from 'react-router-dom'
import { useStore } from '../lib/store'
import { levelProgress, overallStreak, titleOf } from '../lib/logic'
import { LevelUpModal } from './Celebration'

const NAV = [
  { to: '/app', label: 'Today', icon: LayoutDashboard, end: true },
  { to: '/app/habits', label: 'Habits', icon: ListChecks },
  { to: '/app/calendar', label: 'Calendar', icon: CalendarDays },
  { to: '/app/challenges', label: 'Challenges', icon: Swords },
  { to: '/app/friends', label: 'Friends', icon: Users },
  { to: '/app/stats', label: 'Stats', icon: BarChart3 },
]
export const Logo = () => (
  <span className="flex items-center gap-2 font-display text-lg font-bold"><span className="grid h-8 w-8 place-items-center rounded-lg bg-lime text-ink"><Zap size={18} fill="currentColor" /></span>HabitQuest</span>
)
export default function Layout() {
  const { user, xp, data, levelUp, dismissLevelUp, toast } = useStore()
  const p = levelProgress(xp), st = overallStreak(data)
  const cls = ({ isActive }: { isActive: boolean }) => `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${isActive ? 'bg-vio/20 text-white' : 'text-slate-400 hover:bg-panel2 hover:text-white'}`
  return (
    <div className="min-h-screen lg:flex">
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col justify-between border-r border-line bg-panel/60 p-5 lg:flex">
        <div className="space-y-8"><Logo />
          <nav className="space-y-1" aria-label="Main">{NAV.map((n) => <NavLink key={n.to} to={n.to} end={n.end} className={cls}><n.icon size={18} />{n.label}</NavLink>)}</nav></div>
        <div className="space-y-3">
          <NavLink to="/app/profile" className={cls}><UserRound size={18} />{user?.name}</NavLink>
          <div className="card p-4">
            <div className="flex items-center justify-between text-xs text-slate-400"><span>Level {p.level} · {titleOf(p.level)}</span><span className="flex items-center gap-1 text-amber2"><Flame size={13} />{st.current}</span></div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-line"><div className="h-full rounded-full bg-gradient-to-r from-vio to-lime transition-all duration-700" style={{ width: `${p.pct * 100}%` }} /></div>
            <p className="mt-2 text-xs text-slate-400">{p.next} XP to level {p.level + 1}</p>
          </div>
        </div>
      </aside>
      <div className="min-w-0 flex-1 pb-24 lg:pb-0">
        <header className="flex items-center justify-between border-b border-line px-4 py-3 lg:hidden">
          <Logo />
          <NavLink to="/app/profile" className="flex items-center gap-2 rounded-full bg-panel2 px-3 py-1.5 text-xs"><span className="font-semibold text-lime">Lv {p.level}</span><span className="flex items-center gap-1 text-amber2"><Flame size={12} />{st.current}</span></NavLink>
        </header>
        <main className="mx-auto max-w-5xl p-4 sm:p-6 lg:p-10"><Outlet /></main>
      </div>
      <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-6 border-t border-line bg-panel/95 px-1 py-1.5 backdrop-blur lg:hidden" aria-label="Main mobile">
        {NAV.map((n) => <NavLink key={n.to} to={n.to} end={n.end} className={({ isActive }) => `flex flex-col items-center gap-0.5 rounded-lg py-1.5 text-[10px] ${isActive ? 'text-lime' : 'text-slate-400'}`}><n.icon size={20} />{n.label}</NavLink>)}
      </nav>
      <LevelUpModal level={levelUp} onClose={dismissLevelUp} />
      <AnimatePresence>{toast && <motion.div role="status" className="fixed bottom-24 left-1/2 z-50 -translate-x-1/2 rounded-xl border border-line bg-panel2 px-4 py-2.5 text-sm shadow-glow lg:bottom-8" initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ opacity: 0 }}>{toast}</motion.div>}</AnimatePresence>
    </div>
  )
}
