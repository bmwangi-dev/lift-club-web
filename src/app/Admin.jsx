import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Html5Qrcode } from 'html5-qrcode'
import { Camera, Search, CheckCircle2, Ban, ShieldCheck } from 'lucide-react'
import { Badge, Btn, Card } from './ui'
import { useStore, planOf, money, daysLeft, statusOf } from './store'

const fmt = (d) => new Date(d).toLocaleDateString('en-KE', { day: 'numeric', month: 'short', year: 'numeric' })

// Everything staff need about one member: status, plan, payment confirm, suspend, check-in.
function MemberPanel({ id, onDone }) {
  const { find, payments, checkins, confirmPayment, setStatus, checkin } = useStore()
  const [note, setNote] = useState('')
  const m = find(id)
  if (!m) return <Card className="text-lc-orange">No member found for “{id}”.</Card>
  const st = statusOf(m)
  const pending = payments.filter((p) => p.memberId === id && p.status === 'pending')
  const last = checkins.find((c) => c.memberId === id)
  const banner = { active: 'bg-lc-green', pending: 'bg-lc-orange text-forest', expired: 'bg-lc-orange text-forest', suspended: 'bg-red-600' }[st]
  const label = { active: 'Valid membership', pending: 'Awaiting payment', expired: 'Plan expired', suspended: 'Suspended' }[st]

  return (
    <div className="space-y-3">
      <div className={`rounded-2xl p-4 flex items-center gap-3 font-bold ${banner}`}>
        {st === 'active' ? <CheckCircle2 /> : <Ban />}{label}
      </div>
      <Card>
        <div className="flex items-center gap-3">
          <div className="w-14 h-14 rounded-full bg-lc-green grid place-items-center display text-2xl">{m.name[0]}</div>
          <div className="flex-1 min-w-0"><p className="font-bold text-lg truncate">{m.name}</p><p className="text-xs text-beige/60">{m.id} · {m.phone}</p></div>
          <Badge m={m} />
        </div>
        <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
          <div><dt className="text-beige/60 text-xs uppercase">Plan</dt><dd className="font-bold">{planOf(m.plan)?.name || 'None'}</dd></div>
          <div><dt className="text-beige/60 text-xs uppercase">Expires</dt><dd className="font-bold">{m.plan ? fmt(m.expires) : '-'}{m.plan && st === 'active' ? ` (${daysLeft(m)}d)` : ''}</dd></div>
          <div className="col-span-2"><dt className="text-beige/60 text-xs uppercase">Email</dt><dd>{m.email}</dd></div>
          <div className="col-span-2"><dt className="text-beige/60 text-xs uppercase">Last visit</dt><dd>{last ? new Date(last.at).toLocaleString('en-KE') : 'Never'}</dd></div>
        </dl>
      </Card>

      {pending.map((p) => (
        <Card key={p.id} className="ring-lc-orange/60">
          <p className="text-sm">Pending <b>{planOf(p.plan).name}</b> · {money(p.amount)} via {p.method} · <span className="text-beige/60">{p.ref}</span></p>
          <Btn className="w-full mt-3" onClick={() => { confirmPayment(p.id); setNote('Payment confirmed. Plan activated.') }}>Confirm payment</Btn>
        </Card>
      ))}

      {note && <p role="status" className="text-sm text-emerald-300 flex items-center gap-2"><ShieldCheck size={16} />{note}</p>}

      <div className="grid grid-cols-2 gap-3">
        <Btn kind="green" disabled={st !== 'active'} onClick={() => { checkin(id); setNote('Checked in. Welcome to Lift Club.'); onDone?.() }}>Check in</Btn>
        {m.status === 'suspended'
          ? <Btn kind="ghost" onClick={() => setStatus(id, 'active')}>Reinstate</Btn>
          : <Btn kind="danger" onClick={() => setStatus(id, 'suspended')}>Suspend</Btn>}
      </div>
    </div>
  )
}

export function Scan() {
  const { members } = useStore()
  const [id, setId] = useState(null)
  const [cam, setCam] = useState(false)
  const [err, setErr] = useState('')
  const [manual, setManual] = useState('')
  const scanner = useRef(null)

  const stop = async () => {
    const s = scanner.current
    scanner.current = null
    try { await s?.stop(); s?.clear() } catch { /* already stopped */ }
    setCam(false)
  }
  useEffect(() => () => { scanner.current?.stop().catch(() => {}) }, [])

  const start = async () => {
    setErr(''); setId(null); setCam(true)
    await new Promise((r) => setTimeout(r, 50)) // let #reader mount
    try {
      const s = new Html5Qrcode('reader')
      scanner.current = s
      await s.start({ facingMode: 'environment' }, { fps: 10, qrbox: 240 }, (text) => {
        if (text.startsWith('LC:')) { setId(text.slice(3)); stop() }
      })
    } catch { setErr('Camera unavailable. Allow camera access, or use manual entry below.'); setCam(false); scanner.current = null }
  }

  return (
    <div className="space-y-4">
      <h1 className="display text-4xl">Entrance scan</h1>
      <div className="rounded-3xl overflow-hidden bg-pine ring-1 ring-white/10 min-h-60 grid place-items-center">
        {cam ? <div id="reader" className="w-full" /> : (
          <div className="p-8 text-center"><Camera className="mx-auto text-lc-orange mb-3" size={40} />
            <Btn onClick={start}>Scan member QR</Btn></div>
        )}
      </div>
      {cam && <Btn kind="ghost" className="w-full" onClick={stop}>Cancel scan</Btn>}
      {err && <p role="alert" className="text-sm text-lc-orange">{err}</p>}

      <form onSubmit={(e) => { e.preventDefault(); setId(manual.trim().toUpperCase()) }} className="flex gap-2">
        <input value={manual} onChange={(e) => setManual(e.target.value)} placeholder="Or type member ID, e.g. LC-1001" aria-label="Member ID"
          className="flex-1 rounded-xl bg-white/8 ring-1 ring-white/15 px-4 py-3 text-sm outline-none focus:ring-lc-orange" />
        <Btn kind="ghost">Find</Btn>
      </form>
      <div className="flex flex-wrap gap-2">
        <span className="text-xs text-beige/50 w-full">Demo scan (no camera needed):</span>
        {members.slice(0, 5).map((m) => <button key={m.id} onClick={() => setId(m.id)} className="text-xs px-3 py-1.5 rounded-full bg-white/8 ring-1 ring-white/15">{m.name.split(' ')[0]}</button>)}
      </div>
      {id && <MemberPanel key={id} id={id} />}
    </div>
  )
}

export function Members() {
  const { members } = useStore()
  const [q, setQ] = useState('')
  const [f, setF] = useState('all')
  const list = members.filter((m) => (f === 'all' || statusOf(m) === f) && (m.name + m.id + m.phone).toLowerCase().includes(q.toLowerCase()))
  return (
    <div className="space-y-3">
      <h1 className="display text-4xl">Members <span className="text-lc-orange">{members.length}</span></h1>
      <div className="relative"><Search size={16} className="absolute left-4 top-4 text-beige/50" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, ID or phone" aria-label="Search members" className="w-full rounded-xl bg-white/8 ring-1 ring-white/15 pl-10 pr-4 py-3 text-sm outline-none focus:ring-lc-orange" /></div>
      <div className="flex gap-2 overflow-x-auto">
        {['all', 'active', 'pending', 'expired', 'suspended'].map((s) => <button key={s} onClick={() => setF(s)} className={`px-3 py-1.5 rounded-full text-xs font-bold capitalize ${f === s ? 'bg-lc-orange text-forest' : 'bg-white/8'}`}>{s}</button>)}
      </div>
      {list.map((m) => (
        <Link key={m.id} to={`/app/admin/members/${m.id}`} className="flex items-center gap-3 rounded-2xl bg-pine ring-1 ring-white/10 p-3">
          <div className="w-10 h-10 rounded-full bg-lc-green grid place-items-center display">{m.name[0]}</div>
          <div className="flex-1 min-w-0"><p className="font-bold truncate">{m.name}</p><p className="text-xs text-beige/60">{m.id} · {planOf(m.plan)?.name || 'No plan'}</p></div>
          <Badge m={m} />
        </Link>
      ))}
      {!list.length && <p className="text-sm text-beige/60">No members match.</p>}
    </div>
  )
}

export const MemberDetail = () => {
  const { id } = useParams()
  return (<div className="space-y-3"><Link to="/app/admin/members" className="text-sm text-lc-orange">← Members</Link><MemberPanel id={id} /></div>)
}

export function Payments() {
  const { payments, find, confirmPayment } = useStore()
  const sorted = [...payments].sort((a, b) => (a.status === 'pending' ? -1 : 1) - (b.status === 'pending' ? -1 : 1))
  const collected = payments.filter((p) => p.status === 'confirmed').reduce((n, p) => n + p.amount, 0)
  return (
    <div className="space-y-3">
      <h1 className="display text-4xl">Payments</h1>
      <Card><p className="text-xs text-beige/60 uppercase tracking-wider">Confirmed revenue</p><p className="display text-4xl text-lc-orange">{money(collected)}</p></Card>
      {sorted.map((p) => (
        <Card key={p.id}>
          <div className="flex justify-between"><p className="font-bold">{find(p.memberId)?.name}</p><Badge status={p.status} /></div>
          <p className="text-sm text-beige/70">{planOf(p.plan).name} · {money(p.amount)} · {p.method} · {p.ref}</p>
          {p.status === 'pending' && <Btn className="w-full mt-3" onClick={() => confirmPayment(p.id)}>Confirm payment</Btn>}
        </Card>
      ))}
    </div>
  )
}
