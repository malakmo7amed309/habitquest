import { addDays, DAY_LABELS, fmtShort, parse, ymd } from '../lib/date'

export function BarChart({ data, height = 180, color = '#8b5cf6', fmt = (v: number) => `${Math.round(v * 100)}%`, max = 1 }: { data: { label: string; value: number }[]; height?: number; color?: string; fmt?: (v: number) => string; max?: number }) {
  const w = 560, pad = 28, bw = (w - pad * 2) / data.length
  return (
    <svg viewBox={`0 0 ${w} ${height + 28}`} className="w-full" role="img" aria-label="Bar chart">
      {[0, 0.5, 1].map((t) => (
        <g key={t}><line x1={pad} x2={w - pad} y1={height - t * (height - 10)} y2={height - t * (height - 10)} stroke="#262642" strokeDasharray="3 4" />
          <text x={4} y={height - t * (height - 10) + 4} fontSize="10" fill="#64748b">{fmt(t * max)}</text></g>
      ))}
      {data.map((d, i) => {
        const h = Math.max(2, (d.value / max) * (height - 10))
        return (
          <g key={i}>
            <rect x={pad + i * bw + bw * 0.18} y={height - h} width={bw * 0.64} height={h} rx={5} fill={color} opacity={i === data.length - 1 ? 1 : 0.65}>
              <title>{`${d.label}: ${fmt(d.value)}`}</title>
            </rect>
            <text x={pad + i * bw + bw / 2} y={height + 16} fontSize="10" textAnchor="middle" fill="#94a3b8">{d.label}</text>
          </g>
        )
      })}
    </svg>
  )
}

export function LineChart({ values, labels, height = 160, color = '#b4f34d' }: { values: number[]; labels: string[]; height?: number; color?: string }) {
  const w = 560, pad = 28, n = values.length
  const x = (i: number) => pad + (i * (w - pad * 2)) / (n - 1)
  const y = (v: number) => height - 10 - v * (height - 20)
  const pts = values.map((v, i) => `${x(i)},${y(v)}`)
  const area = `M${x(0)},${height - 10} L${pts.join(' L')} L${x(n - 1)},${height - 10} Z`
  return (
    <svg viewBox={`0 0 ${w} ${height + 26}`} className="w-full" role="img" aria-label="Line chart">
      <defs><linearGradient id="lg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={color} stopOpacity=".35" /><stop offset="1" stopColor={color} stopOpacity="0" /></linearGradient></defs>
      {[0, 0.5, 1].map((t) => <g key={t}><line x1={pad} x2={w - pad} y1={y(t)} y2={y(t)} stroke="#262642" strokeDasharray="3 4" /><text x={4} y={y(t) + 4} fontSize="10" fill="#64748b">{t * 100}%</text></g>)}
      <path d={area} fill="url(#lg)" />
      <polyline points={pts.join(' ')} fill="none" stroke={color} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
      {values.map((v, i) => (i % 5 === 0 || i === n - 1) && <circle key={i} cx={x(i)} cy={y(v)} r="3.5" fill={color}><title>{`${labels[i]}: ${Math.round(v * 100)}%`}</title></circle>)}
      {labels.map((l, i) => ((i % 7 === 0 && i <= n - 4) || i === n - 1) && <text key={i} x={x(i)} y={height + 16} fontSize="10" textAnchor="middle" fill="#94a3b8">{l}</text>)}
    </svg>
  )
}

/** GitHub-style heatmap, 15 weeks, Monday rows. */
export function Heatmap({ getRatio, end }: { getRatio: (d: string) => number | null; end: string }) {
  const weeks = 15, cell = 16, gap = 4
  const lastMon = addDays(end, -((parse(end).getDay() + 6) % 7))
  const startMon = addDays(lastMon, -(weeks - 1) * 7)
  const color = (r: number | null) => (r === null ? '#14142a' : r === 0 ? '#1e1e38' : r < 0.5 ? '#4c3a8f' : r < 1 ? '#7c5ce0' : '#b4f34d')
  return (
    <div className="overflow-x-auto">
      <svg width={weeks * (cell + gap) + 34} height={7 * (cell + gap) + 4} role="img" aria-label="Habit activity heatmap">
        {DAY_LABELS.map((d, i) => i % 2 === 0 && <text key={d} x={0} y={i * (cell + gap) + 12} fontSize="10" fill="#64748b">{d}</text>)}
        {Array.from({ length: weeks }).flatMap((_, w) => Array.from({ length: 7 }).map((__, d) => {
          const date = addDays(startMon, w * 7 + d)
          if (date > end) return null
          return <rect key={date} x={34 + w * (cell + gap)} y={d * (cell + gap)} width={cell} height={cell} rx={4} fill={color(getRatio(date))}><title>{`${fmtShort(date)}: ${getRatio(date) === null ? 'rest day' : Math.round((getRatio(date) || 0) * 100) + '%'}`}</title></rect>
        }))}
      </svg>
    </div>
  )
}
export { ymd }
