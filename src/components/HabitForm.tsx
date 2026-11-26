import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { FormEvent, useEffect, useState } from 'react'
import { DAY_LABELS } from '../lib/date'
import { COLORS, Difficulty, Habit, ICONS, XP_BY_DIFFICULTY } from '../lib/types'
import { Icon } from './Icon'

type Draft = Omit<Habit, 'id' | 'createdAt'> & { id?: string }
const blank: Draft = { name: '', icon: 'Dumbbell', color: COLORS[0], days: [0, 1, 2, 3, 4, 5, 6], difficulty: 'medium' }

export function HabitForm({ open, habit, onClose, onSave }: { open: boolean; habit: Habit | null; onClose: () => void; onSave: (h: Draft) => void }) {
  const [d, setD] = useState<Draft>(blank)
  const [err, setErr] = useState('')
  useEffect(() => { if (open) { setD(habit ? { ...habit } : blank); setErr('') } }, [open, habit])
  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (d.name.trim().length < 2) return setErr('Give your habit a name (2+ characters).')
    if (!d.days.length) return setErr('Pick at least one day.')
    onSave({ ...d, name: d.name.trim() }); onClose()
  }
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-40 grid place-items-center bg-ink/80 p-4 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
          <motion.form onSubmit={submit} onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label={habit ? 'Edit habit' : 'New habit'}
            className="card max-h-[92vh] w-full max-w-md space-y-5 overflow-y-auto p-6" initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 20, opacity: 0 }}>
            <div className="flex items-center justify-between"><h2 className="text-xl font-bold">{habit ? 'Edit habit' : 'New habit'}</h2>
              <button type="button" onClick={onClose} aria-label="Close" className="rounded-lg p-1.5 text-slate-400 hover:bg-panel2"><X size={18} /></button></div>
            <div><label className="label" htmlFor="hn">Name</label>
              <input id="hn" className="field" value={d.name} onChange={(e) => setD({ ...d, name: e.target.value })} placeholder="e.g. Stretch for 10 minutes" maxLength={40} autoFocus /></div>
            <div><span className="label">Icon</span><div className="flex flex-wrap gap-2">
              {ICONS.map((i) => <button type="button" key={i} aria-label={i} aria-pressed={d.icon === i} onClick={() => setD({ ...d, icon: i })}
                className={`grid h-10 w-10 place-items-center rounded-xl border ${d.icon === i ? 'border-vio bg-vio/20 text-white' : 'border-line text-slate-400 hover:bg-panel2'}`}><Icon name={i} size={18} /></button>)}</div></div>
            <div><span className="label">Color</span><div className="flex gap-2">
              {COLORS.map((c) => <button type="button" key={c} aria-label={`Color ${c}`} aria-pressed={d.color === c} onClick={() => setD({ ...d, color: c })}
                className={`h-8 w-8 rounded-full ring-offset-2 ring-offset-panel ${d.color === c ? 'ring-2 ring-white' : ''}`} style={{ background: c }} />)}</div></div>
            <div><span className="label">Repeat on</span><div className="flex gap-1.5">
              {DAY_LABELS.map((l, i) => { const on = d.days.includes(i); return (
                <button type="button" key={l} aria-pressed={on} onClick={() => setD({ ...d, days: on ? d.days.filter((x) => x !== i) : [...d.days, i].sort() })}
                  className={`flex-1 rounded-lg border py-2 text-xs font-semibold ${on ? 'border-vio bg-vio/20 text-white' : 'border-line text-slate-400 hover:bg-panel2'}`}>{l[0]}<span className="sr-only">{l}</span></button>) })}</div></div>
            <div><span className="label">Difficulty</span><div className="grid grid-cols-3 gap-2">
              {(['easy', 'medium', 'hard'] as Difficulty[]).map((x) => (
                <button type="button" key={x} aria-pressed={d.difficulty === x} onClick={() => setD({ ...d, difficulty: x })}
                  className={`rounded-xl border px-2 py-2.5 text-sm capitalize ${d.difficulty === x ? 'border-lime bg-lime/10 text-lime' : 'border-line text-slate-300 hover:bg-panel2'}`}>
                  {x}<span className="block text-xs opacity-70">+{XP_BY_DIFFICULTY[x]} XP</span></button>))}</div></div>
            {err && <p className="err" role="alert">{err}</p>}
            <button className="btn btn-primary w-full" type="submit">{habit ? 'Save changes' : 'Create habit'}</button>
          </motion.form>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
