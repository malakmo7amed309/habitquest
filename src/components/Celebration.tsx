import { AnimatePresence, motion } from 'framer-motion'
import { Sparkles, Trophy } from 'lucide-react'
import { useMemo } from 'react'
import { titleOf } from '../lib/logic'

const PALETTE = ['#8b5cf6', '#b4f34d', '#38bdf8', '#fb7185', '#fbbf24', '#f472b6']
export function Confetti({ count = 60 }: { count?: number }) {
  const parts = useMemo(() => Array.from({ length: count }, (_, i) => ({
    id: i, x: (Math.random() - 0.5) * 900, y: -200 - Math.random() * 380, r: Math.random() * 720 - 360,
    c: PALETTE[i % PALETTE.length], w: 6 + Math.random() * 6, d: 0.9 + Math.random() * 0.9,
  })), [count])
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      {parts.map((p) => (
        <motion.span key={p.id} className="absolute left-1/2 top-1/2 block rounded-sm" style={{ width: p.w, height: p.w * 1.6, background: p.c }}
          initial={{ x: 0, y: 0, opacity: 1, rotate: 0 }}
          animate={{ x: p.x, y: [0, p.y, p.y + 700], opacity: [1, 1, 0], rotate: p.r }}
          transition={{ duration: p.d + 1.2, ease: 'easeOut', times: [0, 0.35, 1] }} />
      ))}
    </div>
  )
}

export function LevelUpModal({ level, onClose }: { level: number | null; onClose: () => void }) {
  return (
    <AnimatePresence>
      {level && (
        <motion.div className="fixed inset-0 z-50 grid place-items-center bg-ink/80 p-4 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          role="dialog" aria-modal="true" aria-label={`Level ${level} reached`} data-testid="levelup" onClick={onClose}>
          <Confetti count={80} />
          <motion.div className="card relative w-full max-w-sm overflow-hidden p-8 text-center shadow-glow" onClick={(e) => e.stopPropagation()}
            initial={{ scale: 0.6, y: 40, opacity: 0 }} animate={{ scale: 1, y: 0, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} transition={{ type: 'spring', stiffness: 220, damping: 16 }}>
            <motion.div className="mx-auto grid h-24 w-24 place-items-center rounded-full bg-gradient-to-br from-vio to-lime text-ink"
              initial={{ rotate: -20, scale: 0.4 }} animate={{ rotate: 0, scale: 1 }} transition={{ type: 'spring', delay: 0.15, stiffness: 200, damping: 10 }}>
              <Trophy size={44} />
            </motion.div>
            <p className="mt-5 flex items-center justify-center gap-1.5 text-xs font-semibold uppercase tracking-[0.25em] text-lime"><Sparkles size={14} /> Level up</p>
            <h2 className="mt-2 text-5xl font-bold">Level {level}</h2>
            <p className="mt-2 text-slate-300">You are now a <span className="font-semibold text-white">{titleOf(level)}</span>. Keep the streak alive.</p>
            <button className="btn btn-lime mt-6 w-full" onClick={onClose} autoFocus>Keep going</button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
