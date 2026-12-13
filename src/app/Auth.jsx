import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import Logo from '../components/Logo'
import { Btn, Field } from './ui'
import { useStore } from './store'

const Frame = ({ children }) => (
  <div className="min-h-dvh flex justify-center bg-black/40">
    <div className="w-full max-w-md min-h-dvh bg-forest px-6 pt-[max(2rem,env(safe-area-inset-top))] pb-10 flex flex-col sm:my-4 sm:min-h-0 sm:rounded-[2.5rem] sm:ring-8 sm:ring-black">
      <Link to="/" className="self-start"><Logo size={40} /></Link>
      {children}
    </div>
  </div>
)

export function Login() {
  const { session, loginMember, loginStaff } = useStore()
  const [tab, setTab] = useState('member')
  const [v, setV] = useState('')
  const [err, setErr] = useState('')
  if (session) return <Navigate to={session.role === 'staff' ? '/app/admin' : '/app/member'} replace />

  const go = (e) => {
    e.preventDefault()
    const ok = tab === 'member' ? loginMember(v) : loginStaff(v)
    if (!ok) setErr(tab === 'member' ? 'No member with that phone number. Join below.' : 'Wrong PIN.')
  }
  return (
    <Frame>
      <h1 className="display text-5xl mt-10">Train.<br /><span className="text-lc-orange">Check in.</span><br />Repeat.</h1>
      <div className="mt-8 grid grid-cols-2 p-1 rounded-xl bg-white/8">
        {['member', 'staff'].map((t) => (
          <button key={t} onClick={() => { setTab(t); setV(''); setErr('') }} className={`py-2.5 rounded-lg text-sm font-bold capitalize ${tab === t ? 'bg-lc-orange text-forest' : 'text-beige/70'}`}>{t}</button>
        ))}
      </div>
      <form onSubmit={go} className="mt-5 space-y-4">
        <Field label={tab === 'member' ? 'Phone number' : 'Staff PIN'} value={v} onChange={(e) => setV(e.target.value)}
          type={tab === 'member' ? 'tel' : 'password'} inputMode="numeric" placeholder={tab === 'member' ? '0712345678' : '••••'} required />
        {err && <p role="alert" className="text-sm text-lc-orange">{err}</p>}
        <Btn className="w-full">Sign in</Btn>
      </form>
      <p className="mt-4 text-xs text-beige/60">Demo: member 0712345678 (active), 0745678901 (suspended), 0756789012 (pending). Staff PIN 1234.</p>
      <div className="mt-auto pt-10 text-center text-sm text-beige/70">
        New here? <Link to="/app/signup" className="font-bold text-lc-orange">Join Lift Club</Link>
      </div>
    </Frame>
  )
}

export function Signup() {
  const { signup, members } = useStore()
  const nav = useNavigate()
  const [f, setF] = useState({ name: '', phone: '', email: '' })
  const [err, setErr] = useState('')
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  const submit = (e) => {
    e.preventDefault()
    if (!/^0[17]\d{8}$/.test(f.phone)) return setErr('Enter a valid Kenyan phone number, e.g. 0712345678.')
    if (members.some((m) => m.phone === f.phone)) return setErr('That number is already registered. Sign in instead.')
    signup(f)
    nav('/app/member/plans')
  }
  return (
    <Frame>
      <h1 className="display text-5xl mt-10">Join the <span className="text-lc-orange">club</span></h1>
      <p className="mt-3 text-beige/70 text-sm">Create your profile, pick a plan and get your personal QR entry pass.</p>
      <form onSubmit={submit} className="mt-6 space-y-4">
        <Field label="Full name" value={f.name} onChange={set('name')} required autoComplete="name" />
        <Field label="Phone (M-Pesa)" value={f.phone} onChange={set('phone')} type="tel" inputMode="numeric" required placeholder="0712345678" />
        <Field label="Email" value={f.email} onChange={set('email')} type="email" required />
        {err && <p role="alert" className="text-sm text-lc-orange">{err}</p>}
        <Btn className="w-full">Continue to plans</Btn>
      </form>
      <div className="mt-auto pt-10 text-center text-sm text-beige/70">Already a member? <Link to="/app/login" className="font-bold text-lc-orange">Sign in</Link></div>
    </Frame>
  )
}
