import { motion } from 'framer-motion'
import { CheckCircle2, Gift } from 'lucide-react'
import { Icon } from '../components/Icon'
import { addDays, diffDays, fmtShort, today, weekStart } from '../lib/date'
import { weekChallenges } from '../lib/logic'
import { useStore } from '../lib/store'

export default function Challenges() {
  const { data, claim } = useStore()
  const list = weekChallenges(data), end = addDays(weekStart(today()), 6), left = diffDays(end, today()) + 1
  return (
    <div className="space-y-6">
      <div><h1 className="text-3xl font-bold">Weekly challenges</h1><p className="text-sm text-slate-400">{fmtShort(weekStart(today()))} to {fmtShort(end)} · {left} day{left === 1 ? '' : 's'} left · new ones every Monday</p></div>
      <ul className="grid gap-4 md:grid-cols-3">{list.map((c, i) => { const done = c.progress >= c.target, claimed = data.claimed.includes(c.id); return (
        <motion.li key={c.id} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }} className={`card flex flex-col p-5 ${done && !claimed ? 'border-lime/50 shadow-lime' : ''}`}>
          <span className="grid h-11 w-11 place-items-center rounded-xl bg-vio/20 text-vio2"><Icon name={c.icon} size={22} /></span>
          <h2 className="mt-4 text-lg font-semibold">{c.title}</h2><p className="mt-1 flex-1 text-sm text-slate-400">{c.desc}</p>
          <div className="mt-4 h-2 overflow-hidden rounded-full bg-line"><motion.div className="h-full rounded-full bg-gradient-to-r from-vio to-lime" initial={{ width: 0 }} animate={{ width: `${(c.progress / c.target) * 100}%` }} transition={{ duration: 0.8 }} /></div>
          <div className="mt-2 flex justify-between text-xs text-slate-400"><span>{c.progress} / {c.target}</span><span className="font-semibold text-lime">+{c.reward} XP</span></div>
          {claimed ? <p className="mt-4 flex items-center justify-center gap-2 text-sm text-lime"><CheckCircle2 size={16} /> Claimed</p>
            : <button className={`btn mt-4 ${done ? 'btn-lime' : 'btn-ghost'}`} disabled={!done} onClick={() => claim(c.id)}><Gift size={16} />{done ? 'Claim reward' : 'In progress'}</button>}
        </motion.li>) })}</ul>
    </div>
  )
}
