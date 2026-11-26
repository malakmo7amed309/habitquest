import { FormEvent, useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { Logo } from '../components/Layout'
import { useStore } from '../lib/store'

function Shell({ title, sub, children }: { title: string; sub: string; children: React.ReactNode }) {
  return <div className="grid min-h-screen place-items-center p-4"><div className="w-full max-w-md"><Link to="/" className="mb-8 block"><Logo /></Link>
    <div className="card p-7"><h1 className="text-2xl font-bold">{title}</h1><p className="mt-1 text-sm text-slate-400">{sub}</p>{children}</div></div></div>
}
export function Login() {
  const { login, demo, user } = useStore(), nav = useNavigate()
  const [email, setEmail] = useState(''), [pw, setPw] = useState(''), [err, setErr] = useState(''), [busy, setBusy] = useState(false)
  if (user) return <Navigate to="/app" replace />
  const submit = async (e: FormEvent) => { e.preventDefault(); setBusy(true); const r = await login(email, pw); setBusy(false); if (r) setErr(r); else nav('/app') }
  return <Shell title="Welcome back" sub="Log in to keep your streak going.">
    <form onSubmit={submit} className="mt-6 space-y-4" noValidate>
      <div><label className="label" htmlFor="e">Email</label><input id="e" type="email" className="field" value={email} onChange={(x) => setEmail(x.target.value)} autoComplete="email" /></div>
      <div><label className="label" htmlFor="p">Password</label><input id="p" type="password" className="field" value={pw} onChange={(x) => setPw(x.target.value)} autoComplete="current-password" /></div>
      {err && <p className="err" role="alert">{err}</p>}
      <button className="btn btn-primary w-full" disabled={busy || !email || !pw}>{busy ? 'Logging in...' : 'Log in'}</button>
    </form>
    <button onClick={() => { demo(); nav('/app') }} className="btn btn-ghost mt-3 w-full">Continue with the demo account</button>
    <p className="mt-5 text-center text-sm text-slate-400">New here? <Link className="font-semibold text-lime" to="/signup">Create an account</Link></p>
  </Shell>
}
export function Signup() {
  const { signup, user } = useStore(), nav = useNavigate()
  const [f, setF] = useState({ name: '', email: '', pw: '' }), [errs, setErrs] = useState<Record<string, string>>({}), [busy, setBusy] = useState(false)
  if (user) return <Navigate to="/app" replace />
  const submit = async (e: FormEvent) => {
    e.preventDefault(); const er: Record<string, string> = {}
    if (f.name.trim().length < 2) er.name = 'Enter your name.'
    if (!/^\S+@\S+\.\S+$/.test(f.email)) er.email = 'Enter a valid email.'
    if (f.pw.length < 8) er.pw = 'Use at least 8 characters.'
    setErrs(er); if (Object.keys(er).length) return
    setBusy(true); const r = await signup(f.name, f.email, f.pw); setBusy(false)
    if (r) setErrs({ email: r }); else nav('/app')
  }
  return <Shell title="Create your account" sub="Start your quest in under a minute.">
    <form onSubmit={submit} className="mt-6 space-y-4" noValidate>
      <div><label className="label" htmlFor="n">Name</label><input id="n" className="field" value={f.name} onChange={(x) => setF({ ...f, name: x.target.value })} autoComplete="name" />{errs.name && <p className="err">{errs.name}</p>}</div>
      <div><label className="label" htmlFor="e">Email</label><input id="e" type="email" className="field" value={f.email} onChange={(x) => setF({ ...f, email: x.target.value })} autoComplete="email" />{errs.email && <p className="err">{errs.email}</p>}</div>
      <div><label className="label" htmlFor="p">Password</label><input id="p" type="password" className="field" value={f.pw} onChange={(x) => setF({ ...f, pw: x.target.value })} autoComplete="new-password" />{errs.pw && <p className="err">{errs.pw}</p>}</div>
      <button className="btn btn-primary w-full" disabled={busy}>{busy ? 'Creating...' : 'Create account'}</button>
    </form>
    <p className="mt-5 text-center text-sm text-slate-400">Already playing? <Link className="font-semibold text-lime" to="/login">Log in</Link></p>
  </Shell>
}
