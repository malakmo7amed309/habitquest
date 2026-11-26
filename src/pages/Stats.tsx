import { BarChart, LineChart } from '../components/Charts'
import { Icon } from '../components/Icon'
import { DAY_LABELS, fmtShort } from '../lib/date'
import { habitRate, habitStreak, lastDays, overallStreak, ratio, totalCheckins, totalXp, weekdayBreakdown, weeklyRates } from '../lib/logic'
import { useStore } from '../lib/store'

export default function Stats() {
  const { data } = useStore()
  const st = overallStreak(data), wk = weeklyRates(data, 10), days = lastDays(30)
  const wd = weekdayBreakdown(data), best = wd.indexOf(Math.max(...wd))
  const avg = Math.round((wk.slice(-4).reduce((a, w) => a + w.rate, 0) / 4) * 100)
  const tiles = [['Total XP', totalXp(data), 'text-lime'], ['Check-ins', totalCheckins(data), 'text-white'], ['Best streak', `${st.best} days`, 'text-amber2'], ['4-week rate', `${avg}%`, 'text-vio2']]
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold">Stats</h1>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">{tiles.map(([l, v, c]) => <div key={l as string} className="card p-5"><p className="text-xs uppercase tracking-wider text-slate-400">{l}</p><p className={`mt-1 text-2xl font-bold ${c}`}>{v}</p></div>)}</div>
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card p-5"><h2 className="mb-1 font-semibold">Completion by week</h2><p className="mb-4 text-xs text-slate-400">Share of scheduled habits you finished</p>
          <BarChart data={wk.map((w) => ({ label: fmtShort(w.week).replace(' ', '\u00A0'), value: w.rate }))} /></div>
        <div className="card p-5"><h2 className="mb-1 font-semibold">Last 30 days</h2><p className="mb-4 text-xs text-slate-400">Daily completion rate</p>
          <LineChart values={days.map((d) => ratio(data, d) ?? 0)} labels={days.map(fmtShort)} /></div>
        <div className="card p-5"><h2 className="mb-1 font-semibold">Weekly XP</h2><p className="mb-4 text-xs text-slate-400">XP earned each week</p>
          <BarChart color="#b4f34d" max={Math.max(100, ...wk.map((w) => w.xp))} fmt={(v) => String(Math.round(v))} data={wk.map((w) => ({ label: fmtShort(w.week).replace(' ', '\u00A0'), value: w.xp }))} /></div>
        <div className="card p-5"><h2 className="mb-1 font-semibold">Best days</h2><p className="mb-4 text-xs text-slate-400">You are strongest on <span className="font-semibold text-white">{DAY_LABELS[best]}</span> (last 90 days)</p>
          <BarChart color="#38bdf8" data={DAY_LABELS.map((l, i) => ({ label: l, value: wd[i] }))} /></div>
      </div>
      <div className="card p-5"><h2 className="mb-4 font-semibold">Habit breakdown · last 30 days</h2>
        <ul className="space-y-4">{data.habits.map((h) => { const r = habitRate(data, h); return <li key={h.id} className="flex items-center gap-4">
          <span className="grid h-9 w-9 place-items-center rounded-lg" style={{ background: h.color + '26', color: h.color }}><Icon name={h.icon} size={16} /></span>
          <div className="flex-1"><div className="flex justify-between text-sm"><span>{h.name}</span><span className="font-semibold">{Math.round(r * 100)}%</span></div>
            <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-line"><div className="h-full rounded-full" style={{ width: `${r * 100}%`, background: h.color }} /></div></div>
          <span className="w-16 text-right text-xs text-slate-400">best {habitStreak(data, h).best}d</span></li> })}</ul></div>
    </div>
  )
}
