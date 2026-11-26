import { Flame, Pencil, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { HabitForm } from '../components/HabitForm'
import { Icon } from '../components/Icon'
import { DAY_LABELS } from '../lib/date'
import { habitRate, habitStreak } from '../lib/logic'
import { useStore } from '../lib/store'
import { Habit, XP_BY_DIFFICULTY } from '../lib/types'

export default function Habits() {
  const { data, saveHabit, deleteHabit } = useStore()
  const [edit, setEdit] = useState<Habit | null>(null), [open, setOpen] = useState(false), [confirm, setConfirm] = useState<string | null>(null)
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between"><div><h1 className="text-3xl font-bold">Habits</h1><p className="text-sm text-slate-400">{data.habits.length} habits · tap one to edit</p></div>
        <button className="btn btn-primary" onClick={() => { setEdit(null); setOpen(true) }}><Plus size={16} /> New habit</button></div>
      {!data.habits.length && <p className="card p-8 text-center text-slate-400">No habits yet. Create your first one.</p>}
      <ul className="grid gap-3 sm:grid-cols-2">{data.habits.map((h) => { const s = habitStreak(data, h), r = habitRate(data, h); return (
        <li key={h.id} className="card p-5">
          <div className="flex items-start gap-3"><span className="grid h-11 w-11 place-items-center rounded-xl" style={{ background: h.color + '26', color: h.color }}><Icon name={h.icon} size={20} /></span>
            <div className="min-w-0 flex-1"><p className="truncate font-semibold">{h.name}</p><p className="text-xs capitalize text-slate-400">{h.difficulty} · +{XP_BY_DIFFICULTY[h.difficulty]} XP</p></div>
            <button aria-label={`Edit ${h.name}`} onClick={() => { setEdit(h); setOpen(true) }} className="rounded-lg p-2 text-slate-400 hover:bg-panel2 hover:text-white"><Pencil size={16} /></button>
            <button aria-label={`Delete ${h.name}`} onClick={() => setConfirm(h.id)} className="rounded-lg p-2 text-slate-400 hover:bg-panel2 hover:text-coral"><Trash2 size={16} /></button></div>
          <div className="mt-4 flex gap-1">{DAY_LABELS.map((l, i) => <span key={l} className={`flex-1 rounded-md py-1 text-center text-[10px] font-semibold ${h.days.includes(i) ? 'text-ink' : 'bg-line/60 text-slate-500'}`} style={h.days.includes(i) ? { background: h.color } : undefined}>{l[0]}</span>)}</div>
          <div className="mt-4 grid grid-cols-3 gap-2 text-center text-xs"><div className="rounded-lg bg-panel2 py-2"><p className="flex items-center justify-center gap-1 text-base font-bold text-amber2"><Flame size={14} />{s.current}</p>streak</div>
            <div className="rounded-lg bg-panel2 py-2"><p className="text-base font-bold">{s.best}</p>best</div><div className="rounded-lg bg-panel2 py-2"><p className="text-base font-bold text-lime">{Math.round(r * 100)}%</p>30 days</div></div>
          {confirm === h.id && <div className="mt-4 flex items-center justify-between rounded-lg border border-coral/40 bg-coral/10 p-3 text-sm"><span>Delete and remove its history?</span>
            <span className="flex gap-2"><button className="btn btn-ghost px-3 py-1.5" onClick={() => setConfirm(null)}>Cancel</button><button className="btn bg-coral px-3 py-1.5 text-ink" onClick={() => { deleteHabit(h.id); setConfirm(null) }}>Delete</button></span></div>}
        </li>) })}</ul>
      <HabitForm open={open} habit={edit} onClose={() => setOpen(false)} onSave={saveHabit} />
    </div>
  )
}
