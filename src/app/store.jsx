import { createContext, useContext, useEffect, useState } from 'react'
import seed from '../data/members.json'
import plans from '../data/plans.json'

const KEY = 'lc-state-v1'
const DAY = 86400000
export const iso = (d) => new Date(d).toISOString().slice(0, 10)
export const addDays = (d, n) => iso(new Date(d).getTime() + n * DAY)
export const today = () => iso(Date.now())
export const planOf = (id) => plans.find((p) => p.id === id)
export const money = (n) => 'KSh ' + n.toLocaleString('en-KE')
export const daysLeft = (m) => Math.ceil((new Date(m.expires) - new Date(today())) / DAY)

// Seed dates were written for 2026-12-13; shift them so the demo always looks "now".
function seeded() {
  const off = new Date(today()) - new Date('2026-12-13')
  const sh = (d) => iso(new Date(d).getTime() + off)
  return {
    members: seed.members.map((m) => ({ ...m, start: sh(m.start), expires: sh(m.expires) })),
    payments: seed.payments.map((p) => ({ ...p, date: sh(p.date) })),
    checkins: seed.checkins.map((c) => ({ ...c, at: new Date(new Date(c.at).getTime() + off).toISOString() })),
    session: null,
  }
}

// Effective status: an "active" member whose plan has lapsed is expired.
export const statusOf = (m) => (m.status === 'active' && daysLeft(m) < 0 ? 'expired' : m.status)

const Ctx = createContext()
export const useStore = () => useContext(Ctx)

export function StoreProvider({ children }) {
  const [s, setS] = useState(() => {
    try { return JSON.parse(localStorage.getItem(KEY)) || seeded() } catch { return seeded() }
  })
  useEffect(() => localStorage.setItem(KEY, JSON.stringify(s)), [s])
  const set = (f) => setS((x) => f(x))

  const api = {
    ...s,
    me: s.members.find((m) => m.id === s.session?.id),
    find: (id) => s.members.find((m) => m.id === id),
    loginMember: (phone) => {
      const m = s.members.find((x) => x.phone === phone.trim())
      if (m) set((x) => ({ ...x, session: { role: 'member', id: m.id } }))
      return !!m
    },
    loginStaff: (pin) => {
      const ok = pin === seed.staff.pin
      if (ok) set((x) => ({ ...x, session: { role: 'staff' } }))
      return ok
    },
    logout: () => set((x) => ({ ...x, session: null })),
    signup: ({ name, phone, email }) => {
      const id = 'LC-' + (1000 + s.members.length + 1 + Math.floor(Math.random() * 90))
      const m = { id, name, phone, email, plan: null, start: today(), expires: today(), status: 'pending' }
      set((x) => ({ ...x, members: [...x.members, m], session: { role: 'member', id } }))
      return id
    },
    // Member pays; admin must confirm before the plan is applied.
    pay: (memberId, planId, method) => {
      const ref = method === 'Cash' ? 'CASH' : 'LC' + Math.random().toString(36).slice(2, 10).toUpperCase()
      const p = { id: 'P-' + Date.now(), memberId, plan: planId, amount: planOf(planId).price, method, ref, date: today(), status: 'pending' }
      set((x) => ({ ...x, payments: [p, ...x.payments] }))
      return p
    },
    confirmPayment: (pid) => set((x) => {
      const p = x.payments.find((q) => q.id === pid)
      return {
        ...x,
        payments: x.payments.map((q) => (q.id === pid ? { ...q, status: 'confirmed' } : q)),
        members: x.members.map((m) => {
          if (m.id !== p.memberId) return m
          // Renewal stacks on remaining time; a lapsed plan restarts today.
          const from = daysLeft(m) > 0 && m.status === 'active' ? m.expires : today()
          return { ...m, plan: p.plan, start: from === m.expires ? m.start : today(), expires: addDays(from, planOf(p.plan).days), status: m.status === 'suspended' ? 'suspended' : 'active' }
        }),
      }
    }),
    setStatus: (id, status) => set((x) => ({ ...x, members: x.members.map((m) => (m.id === id ? { ...m, status } : m)) })),
    checkin: (id) => set((x) => ({ ...x, checkins: [{ memberId: id, at: new Date().toISOString() }, ...x.checkins] })),
    reset: () => { localStorage.removeItem(KEY); setS(seeded()) },
  }
  return <Ctx.Provider value={api}>{children}</Ctx.Provider>
}
