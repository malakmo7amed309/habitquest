import { LogOut, RotateCcw } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { levelProgress, titleOf, totalCheckins } from '../lib/logic'
import { useStore } from '../lib/store'

export default function Profile() {
  const { user, xp, data, logout, resetData } = useStore(), nav = useNavigate(), p = levelProgress(xp)
  return (
    <div className="mx-auto max-w-xl space-y-6">
      <h1 className="text-3xl font-bold">Profile</h1>
      <div className="card flex items-center gap-4 p-6"><span className="grid h-16 w-16 place-items-center rounded-full bg-gradient-to-br from-vio to-lime text-2xl font-bold text-ink">{user?.name[0]}</span>
        <div><p className="text-lg font-semibold">{user?.name}</p><p className="text-sm text-slate-400">{user?.handle} · {user?.email}</p><p className="mt-1 text-sm text-lime">Level {p.level} {titleOf(p.level)} · {xp} XP · {totalCheckins(data)} check-ins</p></div></div>
      <div className="card space-y-3 p-6"><h2 className="font-semibold">Account</h2>
        <p className="text-sm text-slate-400">HabitQuest is a front-end demo. Accounts and progress are stored only in this browser (localStorage), and passwords are hashed before they are saved.</p>
        <div className="flex flex-wrap gap-3"><button className="btn btn-ghost" onClick={() => { logout(); nav('/') }}><LogOut size={16} /> Log out</button>
          <button className="btn btn-ghost text-coral" onClick={() => { if (confirm('Reset all habits and progress?')) resetData() }}><RotateCcw size={16} /> Reset my data</button></div></div>
    </div>
  )
}
