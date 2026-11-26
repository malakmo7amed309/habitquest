import { motion } from 'framer-motion'
import { BarChart3, Check, CalendarCheck, Flame, Swords, Trophy, Users, Zap } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { Logo } from '../components/Layout'
import { Ring } from '../components/Ring'
import { useStore } from '../lib/store'

const FEATURES = [
  { icon: Zap, t: 'XP and levels', d: 'Every check-in earns XP. Easy, medium and hard habits pay differently, and a perfect day pays a bonus.' },
  { icon: Flame, t: 'Streaks that matter', d: 'Per-habit and overall streaks that respect your schedule, so rest days never break them.' },
  { icon: CalendarCheck, t: 'Habit calendar', d: 'A heatmap and month view of every day. Tap a past day to fix a missed check-in.' },
  { icon: Swords, t: 'Weekly challenges', d: 'Three fresh goals every Monday with bonus XP you claim when you finish them.' },
  { icon: Users, t: 'Friends leaderboard', d: 'Compare weekly and all-time XP with friends and see who is on top.' },
  { icon: BarChart3, t: 'Stats and charts', d: 'Completion trends, best weekdays and a rate for every habit.' },
]
export default function Landing() {
  const { demo, user } = useStore(), nav = useNavigate()
  const tryDemo = () => { demo(); nav('/app') }
  return (
    <div className="min-h-screen">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5"><Logo />
        <div className="flex items-center gap-2">{user ? <Link to="/app" className="btn btn-primary">Open app</Link> : <><Link to="/login" className="btn btn-ghost">Log in</Link><Link to="/signup" className="btn btn-primary hidden sm:inline-flex">Sign up</Link></>}</div></header>
      <section className="mx-auto grid max-w-6xl items-center gap-12 px-5 pb-20 pt-10 lg:grid-cols-2 lg:pt-20">
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
          <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-line bg-panel px-3 py-1 text-xs text-lime"><Trophy size={14} /> Habits, but make it a game</p>
          <h1 className="text-5xl font-bold leading-[1.05] sm:text-6xl">Level up your <span className="bg-gradient-to-r from-vio2 to-lime bg-clip-text text-transparent">daily habits.</span></h1>
          <p className="mt-5 max-w-lg text-lg text-slate-300">Check in, earn XP, keep your streak and take on weekly challenges with friends. Small wins, stacked every day.</p>
          <div className="mt-8 flex flex-wrap gap-3"><button onClick={tryDemo} className="btn btn-lime px-6 py-3">Try the live demo</button><Link to="/signup" className="btn btn-ghost px-6 py-3">Create an account</Link></div>
          <p className="mt-4 text-xs text-slate-500">No server needed. Your data stays in this browser.</p>
        </motion.div>
        <motion.div initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.7, delay: 0.1 }} className="card relative p-6 shadow-glow" aria-hidden>
          <div className="flex items-center gap-5"><Ring pct={0.75} size={104} color="#b4f34d"><div><p className="text-2xl font-bold">3/4</p><p className="text-[10px] text-slate-400">today</p></div></Ring>
            <div className="flex-1"><p className="text-xs text-slate-400">Level 7 · Ranger</p><div className="mt-2 h-2.5 overflow-hidden rounded-full bg-line"><div className="h-full w-[68%] rounded-full bg-gradient-to-r from-vio to-lime" /></div><p className="mt-2 text-xs text-slate-400">96 XP to level 8</p></div></div>
          <ul className="mt-5 space-y-2.5">{[['Morning workout', true, '#b4f34d', '12'], ['Read 20 pages', true, '#38bdf8', '9'], ['Meditate 10 min', true, '#8b5cf6', '21'], ['Write in journal', false, '#fbbf24', '4']].map(([n, d, c, s]) => (
            <li key={n as string} className="flex items-center gap-3 rounded-xl border border-line bg-panel2 px-4 py-3"><span className="grid h-8 w-8 place-items-center rounded-full" style={{ background: d ? (c as string) : 'transparent', border: `2px solid ${c}` }}>{d && <Check size={16} className="text-ink" strokeWidth={3} />}</span><span className="flex-1 text-sm">{n}</span><span className="flex items-center gap-1 text-xs text-amber2"><Flame size={12} />{s}</span></li>))}</ul>
        </motion.div>
      </section>
      <section className="mx-auto max-w-6xl px-5 pb-24"><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map((f, i) => <motion.div key={f.t} className="card p-6" initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.05 }}>
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-vio/20 text-vio2"><f.icon size={20} /></span><h3 className="mt-4 text-lg font-semibold">{f.t}</h3><p className="mt-1.5 text-sm text-slate-400">{f.d}</p></motion.div>)}</div></section>
      <footer className="border-t border-line py-8 text-center text-xs text-slate-500">HabitQuest · a portfolio project built with React and TypeScript</footer>
    </div>
  )
}
