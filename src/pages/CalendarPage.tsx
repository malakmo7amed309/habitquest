import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useState } from 'react'
import { Heatmap } from '../components/Charts'
import { addDays, DAY_LABELS, fmtLong, monthName, today, ymd } from '../lib/date'
import { dayXp, doneOn, isPerfect, ratio, scheduledOn } from '../lib/logic'
import { useStore } from '../lib/store'

export default function CalendarPage() {
  const { data, toggle } = useStore()
  const t = new Date()
  const [ym, setYm] = useState({ y: t.getFullYear(), m: t.getMonth() })
  const [sel, setSel] = useState(today())
  const first = new Date(ym.y, ym.m, 1), lead = (first.getDay() + 6) % 7, days = new Date(ym.y, ym.m + 1, 0).getDate()
  const cells = [...Array(lead).fill(null), ...Array.from({ length: days }, (_, i) => ymd(new Date(ym.y, ym.m, i + 1)))]
  const move = (n: number) => { const d = new Date(ym.y, ym.m + n, 1); setYm({ y: d.getFullYear(), m: d.getMonth() }) }
  const sched = scheduledOn(data, sel), done = doneOn(data, sel).map((h) => h.id)
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Calendar</h1>
      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="card p-5">
          <div className="mb-4 flex items-center justify-between"><h2 className="text-lg font-semibold">{monthName(ym.y, ym.m)}</h2>
            <div className="flex gap-1"><button aria-label="Previous month" className="rounded-lg p-2 hover:bg-panel2" onClick={() => move(-1)}><ChevronLeft size={18} /></button><button aria-label="Next month" className="rounded-lg p-2 hover:bg-panel2" onClick={() => move(1)}><ChevronRight size={18} /></button></div></div>
          <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] text-slate-500">{DAY_LABELS.map((d) => <span key={d}>{d}</span>)}</div>
          <div className="mt-1.5 grid grid-cols-7 gap-1.5">{cells.map((d, i) => { if (!d) return <span key={i} />
            const r = ratio(data, d), future = d > today(), perfect = isPerfect(data, d), on = d === sel
            return <button key={d} onClick={() => setSel(d)} aria-label={d} aria-pressed={on}
              className={`relative aspect-square rounded-xl border text-sm transition ${on ? 'border-vio' : 'border-transparent hover:border-line'} ${future ? 'opacity-40' : ''}`}
              style={{ background: r === null || future ? '#14142a' : r === 0 ? '#1e1e38' : perfect ? 'rgba(180,243,77,.85)' : `rgba(139,92,246,${0.25 + r * 0.55})`, color: perfect && !future ? '#0a0a14' : undefined }}>
              {+d.slice(8)}{d === today() && <span className="absolute bottom-1 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-white" />}</button> })}</div>
          <div className="mt-4 flex flex-wrap gap-4 text-xs text-slate-400"><span className="flex items-center gap-1.5"><i className="h-3 w-3 rounded bg-lime" />Perfect day</span><span className="flex items-center gap-1.5"><i className="h-3 w-3 rounded bg-vio/60" />Partial</span><span className="flex items-center gap-1.5"><i className="h-3 w-3 rounded bg-[#1e1e38]" />Missed</span></div>
        </div>
        <div className="card p-5">
          <p className="text-xs uppercase tracking-wider text-slate-400">{fmtLong(sel)}</p>
          <p className="mt-1 text-2xl font-bold text-lime">{dayXp(data, sel)} XP</p>
          <ul className="mt-4 space-y-2">{sched.length === 0 && <li className="text-sm text-slate-400">Rest day.</li>}
            {sched.map((h) => { const on = done.includes(h.id); return <li key={h.id}><button disabled={sel > today()} onClick={() => toggle(h.id, sel)} aria-pressed={on}
              className="flex w-full items-center gap-3 rounded-xl border border-line bg-panel2 px-3 py-2.5 text-left text-sm disabled:opacity-50"><span className="h-4 w-4 rounded-full border-2" style={{ borderColor: h.color, background: on ? h.color : 'transparent' }} /><span className={on ? 'text-slate-400 line-through' : ''}>{h.name}</span></button></li> })}</ul>
          <p className="mt-4 text-xs text-slate-500">Tap a habit to fix a past check-in.</p>
        </div>
      </div>
      <div className="card p-5"><h2 className="mb-4 text-lg font-semibold">Last 15 weeks</h2><Heatmap getRatio={(d) => ratio(data, d)} end={today()} /></div>
      <span className="hidden">{addDays(today(), 0)}</span>
    </div>
  )
}
