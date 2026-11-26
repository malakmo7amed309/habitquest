import { AnimatePresence, motion } from 'framer-motion'
import { Check, Flame, Plus, Sparkles } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Icon } from '../components/Icon'
import { Ring } from '../components/Ring'
import { HabitForm } from '../components/HabitForm'
import { TEMPLATES } from '../lib/seed'
import { addDays, DAY_LABELS, fmtLong, today, weekDays } from '../lib/date'
import { habitStreak, isPerfect, levelProgress, overallStreak, scheduledOn, titleOf, weeklyXp } from '../lib/logic'
import { useStore } from '../lib/store'
import { PERFECT_DAY_BONUS, XP_BY_DIFFICULTY } from '../lib/types'

const PARTS = ['#b4f34d', '#8b5cf6', '#fbbf24', '#38bdf8', '#fb7185']
function Burst({ id }: { id: number }) {
  return <span key={id} className="pointer-events-none absolute inset-0" aria-hidden>
    {Array.from({ length: 10 }).map((_, i) => { const a = (i / 10) * Math.PI * 2
      return <motion.span key={i} className="absolute left-1/2 top-1/2 h-1.5 w-1.5 rounded-full" style={{ background: PARTS[i % 5] }}
        initial={{ x: 0, y: 0, opacity: 1, scale: 1 }} animate={{ x: Math.cos(a) * 38, y: Math.sin(a) * 38, opacity: 0, scale: 0.3 }} transition={{ duration: 0.65, ease: 'easeOut' }} />})}
  </span>
}

export default function Today() {
  const { user, data, xp, toggle, gain, saveHabit, addTemplates } = useStore()
  const [date, setDate] = useState(today())
  const [form, setForm] = useState(false)
  const [picked, setPicked] = useState<number[]>([0, 1, 2])
  const sched = useMemo(() => scheduledOn(data, date), [data, date])
  const done = sched.filter((h) => (data.log[date] || []).includes(h.id))
  const pct = sched.length ? done.length / sched.length : 0
  const p = levelProgress(xp), st = overallStreak(data), isToday = date === today()
  const hour = new Date().getHours(), greet = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'

  if (!data.habits.length) return (
    <div className="mx-auto max-w-xl text-center">
      <h1 className="text-3xl font-bold">Welcome, {user?.name.split(' ')[0]}</h1>
      <p className="mt-2 text-slate-400">Pick a few habits to start your quest. You can change them anytime.</p>
      <ul className="mt-6 space-y-2 text-left">{TEMPLATES.map((t, i) => { const on = picked.includes(i); return (
        <li key={t.name}><button onClick={() => setPicked(on ? picked.filter((x) => x !== i) : [...picked, i])} aria-pressed={on}
          className={`flex w-full items-center gap-3 rounded-xl border px-4 py-3 transition ${on ? 'border-vio bg-vio/15' : 'border-line bg-panel hover:bg-panel2'}`}>
          <span className="grid h-9 w-9 place-items-center rounded-lg" style={{ background: t.color + '26', color: t.color }}><Icon name={t.icon} size={18} /></span>
          <span className="flex-1 font-medium">{t.name}</span><span className="text-xs text-slate-400">+{XP_BY_DIFFICULTY[t.difficulty]} XP</span>
          <span className={`grid h-5 w-5 place-items-center rounded-full border ${on ? 'border-lime bg-lime text-ink' : 'border-line'}`}>{on && <Check size={13} />}</span></button></li>) })}</ul>
      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
        <button className="btn btn-lime" disabled={!picked.length} onClick={() => addTemplates(picked)}>Start with {picked.length} habit{picked.length === 1 ? '' : 's'}</button>
        <button className="btn btn-ghost" onClick={() => setForm(true)}>Create my own</button></div>
      <HabitForm open={form} habit={null} onClose={() => setForm(false)} onSave={saveHabit} />
    </div>)

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div><p className="text-sm text-slate-400">{fmtLong(date)}</p><h1 className="text-3xl font-bold">{isToday ? `${greet}, ${user?.name.split(' ')[0]}` : 'Catch up'}</h1></div>
        <button className="btn btn-primary" onClick={() => setForm(true)}><Plus size={16} /> New habit</button>
      </div>

      <div className="grid grid-cols-7 gap-1.5" role="tablist" aria-label="Week">
        {weekDays(today()).map((d, i) => { const future = d > today(), sel = d === date, perfect = isPerfect(data, d); return (
          <button key={d} disabled={future} onClick={() => setDate(d)} role="tab" aria-selected={sel}
            className={`rounded-xl border py-2 text-center transition disabled:opacity-35 ${sel ? 'border-vio bg-vio/20' : 'border-line bg-panel hover:bg-panel2'}`}>
            <span className="block text-[11px] text-slate-400">{DAY_LABELS[i]}</span><span className="block text-sm font-semibold">{+d.slice(8)}</span>
            <span className={`mx-auto mt-1 block h-1.5 w-1.5 rounded-full ${perfect ? 'bg-lime' : (data.log[d] || []).length ? 'bg-vio2' : 'bg-transparent'}`} /></button>) })}
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="card flex items-center gap-5 p-5 md:col-span-1">
          <Ring pct={pct} size={104} color={pct === 1 ? '#b4f34d' : '#8b5cf6'}><div><p className="text-2xl font-bold" data-testid="progress">{done.length}/{sched.length}</p><p className="text-[10px] uppercase tracking-wider text-slate-400">done</p></div></Ring>
          <div className="text-sm text-slate-300">{sched.length === 0 ? 'Rest day. Enjoy it.' : pct === 1 ? <span className="flex items-center gap-1 text-lime"><Sparkles size={14} /> Perfect day! +{PERFECT_DAY_BONUS} bonus XP</span> : `${sched.length - done.length} to go. Finish all for +${PERFECT_DAY_BONUS} bonus XP.`}</div>
        </div>
        <div className="card p-5 md:col-span-2">
          <div className="flex items-center justify-between"><div><p className="text-xs uppercase tracking-wider text-slate-400">Level {p.level}</p><p className="text-xl font-bold">{titleOf(p.level)}</p></div>
            <div className="flex gap-5 text-center"><div><p className="flex items-center justify-center gap-1 text-xl font-bold text-amber2"><Flame size={18} />{st.current}</p><p className="text-[11px] text-slate-400">day streak</p></div>
              <div><p className="text-xl font-bold text-lime">{weeklyXp(data)}</p><p className="text-[11px] text-slate-400">XP this week</p></div></div></div>
          <div className="mt-4 h-3 overflow-hidden rounded-full bg-line"><motion.div className="h-full rounded-full bg-gradient-to-r from-vio to-lime" initial={false} animate={{ width: `${p.pct * 100}%` }} transition={{ type: 'spring', stiffness: 80, damping: 18 }} /></div>
          <p className="mt-2 text-xs text-slate-400">{p.into} / {p.need} XP · {p.next} to level {p.level + 1}</p>
        </div>
      </div>

      <section aria-label="Habits">
        <h2 className="mb-3 text-lg font-semibold">{isToday ? "Today's habits" : 'Habits that day'}</h2>
        {sched.length === 0 && <p className="card p-6 text-center text-sm text-slate-400">Nothing scheduled. Add a habit or enjoy the rest day.</p>}
        <ul className="space-y-2.5">
          <AnimatePresence initial={false}>{sched.map((h) => { const on = done.includes(h), s = habitStreak(data, h, date), just = gain?.habitId === h.id && on; return (
            <motion.li layout key={h.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
              className={`card relative flex items-center gap-4 p-4 transition ${on ? 'border-lime/40' : ''}`} style={on ? { background: 'linear-gradient(90deg, rgba(180,243,77,.08), transparent)' } : undefined}>
              <button onClick={() => toggle(h.id, date)} aria-pressed={on} aria-label={`${on ? 'Undo' : 'Complete'} ${h.name}`} data-testid={`check-${h.name}`}
                className="relative grid h-12 w-12 shrink-0 place-items-center rounded-full border-2 transition active:scale-90" style={{ borderColor: h.color, background: on ? h.color : 'transparent', color: on ? '#0a0a14' : h.color }}>
                <AnimatePresence mode="wait" initial={false}>{on ? <motion.span key="c" initial={{ scale: 0, rotate: -90 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 400, damping: 14 }}><Check size={24} strokeWidth={3} /></motion.span> : <motion.span key="i" initial={{ scale: 0.6 }} animate={{ scale: 1 }}><Icon name={h.icon} size={20} /></motion.span>}</AnimatePresence>
                {just && <Burst id={gain!.key} />}
              </button>
              <div className="min-w-0 flex-1"><p className={`truncate font-medium ${on ? 'text-slate-400 line-through decoration-lime/60' : ''}`}>{h.name}</p>
                <p className="mt-0.5 flex items-center gap-3 text-xs text-slate-400"><span className="capitalize">{h.difficulty}</span><span className="flex items-center gap-1 text-amber2"><Flame size={12} />{s.current} day{s.current === 1 ? '' : 's'}</span></p></div>
              <span className="relative text-sm font-semibold text-lime">+{XP_BY_DIFFICULTY[h.difficulty]} XP
                {just && <span key={gain!.key} className="xp-float absolute -top-1 right-0 whitespace-nowrap rounded-full bg-lime px-2 py-0.5 text-xs font-bold text-ink">+{gain!.xp} XP</span>}</span>
            </motion.li>) })}</AnimatePresence>
        </ul>
      </section>
      <HabitForm open={form} habit={null} onClose={() => setForm(false)} onSave={saveHabit} />
      <span className="hidden">{addDays(date, 0)}</span>
    </div>
  )
}
