import { Crown, UserMinus, UserPlus } from 'lucide-react'
import { useState } from 'react'
import { motion } from 'framer-motion'
import { FRIENDS, friendAllXp, friendWeekXp } from '../lib/friends'
import { levelOf, titleOf, totalXp, weeklyXp } from '../lib/logic'
import { useStore } from '../lib/store'

export default function Friends() {
  const { user, data, addFriend, removeFriend } = useStore()
  const [tab, setTab] = useState<'week' | 'all'>('week')
  const me = { id: 'me', name: `${user?.name} (you)`, color: '#a78bfa', xp: tab === 'week' ? weeklyXp(data) : totalXp(data) }
  const rows = [me, ...FRIENDS.filter((f) => data.friends.includes(f.id)).map((f) => ({ id: f.id, name: f.name, color: f.color, xp: tab === 'week' ? friendWeekXp(f) : friendAllXp(f) }))].sort((a, b) => b.xp - a.xp)
  const max = Math.max(1, ...rows.map((r) => r.xp)), sugg = FRIENDS.filter((f) => !data.friends.includes(f.id))
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3"><div><h1 className="text-3xl font-bold">Friends</h1><p className="text-sm text-slate-400">Sample friends for the demo. Real invites need a backend.</p></div>
        <div className="flex rounded-xl border border-line bg-panel p-1" role="tablist">{(['week', 'all'] as const).map((t) => <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)} className={`rounded-lg px-4 py-1.5 text-sm font-medium ${tab === t ? 'bg-vio text-white' : 'text-slate-400'}`}>{t === 'week' ? 'This week' : 'All time'}</button>)}</div></div>
      <ol className="space-y-2.5" data-testid="leaderboard">{rows.map((r, i) => { const isMe = r.id === 'me'; return (
        <motion.li layout key={r.id} className={`card flex items-center gap-4 p-4 ${isMe ? 'border-vio/60 bg-vio/10' : ''}`}>
          <span className={`grid h-9 w-9 place-items-center rounded-full text-sm font-bold ${i === 0 ? 'bg-amber2 text-ink' : 'bg-panel2 text-slate-300'}`}>{i === 0 ? <Crown size={16} /> : i + 1}</span>
          <span className="grid h-10 w-10 place-items-center rounded-full font-bold text-ink" style={{ background: r.color }}>{r.name[0]}</span>
          <div className="min-w-0 flex-1"><p className="truncate font-medium">{r.name}</p>
            <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-line"><motion.div className="h-full rounded-full" style={{ background: r.color }} initial={false} animate={{ width: `${(r.xp / max) * 100}%` }} /></div></div>
          <div className="text-right"><p className="font-bold text-lime">{r.xp} XP</p>{tab === 'all' && <p className="text-[11px] text-slate-400">Lv {levelOf(r.xp)} · {titleOf(levelOf(r.xp))}</p>}</div>
          {!isMe && <button aria-label={`Remove ${r.name}`} onClick={() => removeFriend(r.id)} className="rounded-lg p-2 text-slate-500 hover:bg-panel2 hover:text-coral"><UserMinus size={16} /></button>}
        </motion.li>) })}</ol>
      {sugg.length > 0 && <section><h2 className="mb-3 text-lg font-semibold">Add friends</h2><ul className="grid gap-2.5 sm:grid-cols-2">{sugg.map((f) => <li key={f.id} className="card flex items-center gap-3 p-3.5">
        <span className="grid h-10 w-10 place-items-center rounded-full font-bold text-ink" style={{ background: f.color }}>{f.name[0]}</span><div className="flex-1"><p className="font-medium">{f.name}</p><p className="text-xs text-slate-400">{f.handle}</p></div>
        <button className="btn btn-ghost px-3 py-1.5" onClick={() => addFriend(f.id)}><UserPlus size={15} /> Add</button></li>)}</ul></section>}
    </div>
  )
}
