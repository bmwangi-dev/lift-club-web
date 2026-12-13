import { useState } from 'react'
import { Link, useNavigate, useParams, Navigate } from 'react-router-dom'
import { QRCodeSVG } from 'qrcode.react'
import { Check, Smartphone, Banknote, Loader2 } from 'lucide-react'
import plans from '../data/plans.json'
import { Badge, Btn, Card } from './ui'
import { useStore, planOf, money, daysLeft, statusOf } from './store'

const fmt = (d) => new Date(d).toLocaleDateString('en-KE', { day: 'numeric', month: 'short', year: 'numeric' })

export function Pass() {
  const { me, checkins, payments } = useStore()
  const st = statusOf(me)
  const left = daysLeft(me)
  const plan = planOf(me.plan)
  const awaiting = payments.some((p) => p.memberId === me.id && p.status === 'pending')
  const visits = checkins.filter((c) => c.memberId === me.id).slice(0, 4)
  const total = plan?.days || 1
  const pct = st === 'active' ? Math.max(0, Math.min(100, (left / total) * 100)) : 0

  return (
    <div className="space-y-4">
      <div>
        <p className="text-beige/60 text-sm">Welcome back,</p>
        <h1 className="display text-4xl">{me.name.split(' ')[0]}</h1>
      </div>

      <div className="rounded-3xl bg-beige text-forest p-5 text-center">
        <div className="flex justify-between items-center mb-3">
          <span className="font-bold text-sm">{me.id}</span><Badge m={me} onLight />
        </div>
        <div className="mx-auto w-fit p-3 bg-white rounded-2xl">
          <QRCodeSVG value={`LC:${me.id}`} size={190} fgColor="#0b2016" level="M" />
        </div>
        <p className="mt-3 text-xs font-semibold tracking-wide uppercase text-forest/60">Show this at the entrance</p>
      </div>

      {awaiting && <Card className="text-sm text-lc-orange">Payment received. The front desk is confirming it, then your pass goes live.</Card>}
      {st === 'suspended' && <Card className="text-sm text-red-300">Your membership is suspended. Please see the front desk.</Card>}

      <Card>
        <div className="flex justify-between items-baseline">
          <div><p className="text-xs text-beige/60 uppercase tracking-wider">Plan</p><p className="font-bold text-lg">{plan ? plan.name : 'No plan yet'}</p></div>
          {plan && <p className="text-sm text-beige/70">{st === 'expired' ? `Expired ${fmt(me.expires)}` : `Ends ${fmt(me.expires)}`}</p>}
        </div>
        {plan && <div className="mt-3 h-2 rounded-full bg-white/10 overflow-hidden"><div className="h-full bg-lc-orange" style={{ width: pct + '%' }} /></div>}
        {plan && st === 'active' && <p className="mt-2 text-sm text-beige/70">{left} day{left === 1 ? '' : 's'} left</p>}
        <Link to="/app/member/plans"><Btn kind={left <= 7 || st !== 'active' ? 'primary' : 'ghost'} className="w-full mt-4">{plan ? 'Renew subscription' : 'Choose a plan'}</Btn></Link>
      </Card>

      {visits.length > 0 && (
        <Card>
          <p className="text-xs text-beige/60 uppercase tracking-wider mb-2">Recent visits</p>
          {visits.map((v) => <p key={v.at} className="text-sm py-1 border-t border-white/5 first:border-0">{new Date(v.at).toLocaleString('en-KE', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</p>)}
        </Card>
      )}
    </div>
  )
}

export function Plans() {
  const { me } = useStore()
  return (
    <div className="space-y-3">
      <h1 className="display text-4xl">{me.plan ? 'Renew' : 'Choose'} your plan</h1>
      <p className="text-sm text-beige/70">Monthly is KSh 6,000. Longer plans cost less per day.</p>
      {plans.map((p) => (
        <Link key={p.id} to={`/app/member/pay/${p.id}`} className={`block rounded-2xl p-4 ring-1 ${p.popular ? 'bg-lc-green/25 ring-lc-orange' : 'bg-pine ring-white/10'}`}>
          <div className="flex justify-between items-start">
            <div>
              <p className="font-bold text-lg flex items-center gap-2">{p.name}{p.popular && <span className="text-[10px] px-2 py-0.5 rounded-full bg-lc-orange text-forest uppercase">Popular</span>}{p.save && <span className="text-[10px] px-2 py-0.5 rounded-full bg-moss/30 text-emerald-300 uppercase">Save {p.save}</span>}</p>
              <p className="text-xs text-beige/60 mt-0.5">KSh {p.perDay}/day · {p.days} day{p.days > 1 ? 's' : ''}</p>
            </div>
            <p className="display text-2xl text-lc-orange">{money(p.price)}</p>
          </div>
        </Link>
      ))}
    </div>
  )
}

export function Pay() {
  const { planId } = useParams()
  const { me, pay } = useStore()
  const nav = useNavigate()
  const [method, setMethod] = useState('M-Pesa')
  const [phase, setPhase] = useState('form') // form | push | done
  const [ref, setRef] = useState('')
  const plan = planOf(planId)
  if (!plan) return <Navigate to="/app/member/plans" replace />

  const go = () => {
    // Simulated STK push; real M-Pesa (Daraja) needs a backend, see README.
    setPhase('push')
    setTimeout(() => { setRef(pay(me.id, plan.id, method).ref); setPhase('done') }, method === 'M-Pesa' ? 2500 : 600)
  }

  if (phase === 'push') return (
    <div className="text-center pt-24 space-y-4"><Loader2 className="mx-auto animate-spin text-lc-orange" size={48} />
      <p className="display text-3xl">Check your phone</p><p className="text-beige/70 text-sm">Enter your M-Pesa PIN for {money(plan.price)} on {me.phone}.</p></div>
  )
  if (phase === 'done') return (
    <div className="text-center pt-16 space-y-4">
      <div className="mx-auto w-20 h-20 rounded-full bg-lc-green grid place-items-center"><Check size={40} /></div>
      <p className="display text-4xl">Payment sent</p>
      <p className="text-beige/70 text-sm">Reference <b className="text-cream">{ref}</b>.<br />The front desk will confirm it and your {plan.name} plan goes live.</p>
      <Btn className="w-full" onClick={() => nav('/app/member')}>Back to my pass</Btn>
    </div>
  )
  return (
    <div className="space-y-4">
      <h1 className="display text-4xl">Checkout</h1>
      <Card><div className="flex justify-between"><span>{plan.name} · {plan.days} day{plan.days > 1 ? 's' : ''}</span><b>{money(plan.price)}</b></div></Card>
      {[['M-Pesa', Smartphone, `STK push to ${me.phone}`], ['Cash', Banknote, 'Pay at the front desk']].map(([m, Icon, sub]) => (
        <button key={m} onClick={() => setMethod(m)} className={`w-full flex items-center gap-3 rounded-2xl p-4 text-left ring-1 ${method === m ? 'ring-lc-orange bg-lc-orange/10' : 'ring-white/10 bg-pine'}`}>
          <Icon className="text-lc-orange" /><span><b className="block">{m}</b><span className="text-xs text-beige/60">{sub}</span></span>
        </button>
      ))}
      <Btn className="w-full" onClick={go}>{method === 'M-Pesa' ? `Pay ${money(plan.price)}` : 'Reserve plan'}</Btn>
    </div>
  )
}
