import { statusOf } from './store'

const tone = {
  active: 'bg-moss/20 text-emerald-300 ring-moss/50',
  pending: 'bg-lc-orange/20 text-lc-orange ring-lc-orange/50',
  expired: 'bg-lc-orange/20 text-lc-orange ring-lc-orange/50',
  suspended: 'bg-red-500/20 text-red-300 ring-red-400/50',
  confirmed: 'bg-moss/20 text-emerald-300 ring-moss/50',
}

export const Badge = ({ status, m, onLight }) => {
  const s = m ? statusOf(m) : status
  const c = onLight ? (s === 'active' ? 'bg-lc-green text-cream ring-lc-green' : s === 'suspended' ? 'bg-red-600 text-white ring-red-600' : 'bg-lc-orange text-forest ring-lc-orange') : tone[s]
  return <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider ring-1 ${c}`}>{s}</span>
}

export const Btn = ({ kind = 'primary', className = '', ...p }) => {
  const k = {
    primary: 'bg-lc-orange text-forest hover:bg-ember',
    green: 'bg-lc-green text-cream hover:bg-moss',
    ghost: 'bg-white/8 text-cream hover:bg-white/15 ring-1 ring-white/15',
    danger: 'bg-red-500/90 text-white hover:bg-red-500',
  }[kind]
  return <button {...p} className={`rounded-xl px-4 py-3 font-bold text-sm transition active:scale-[.98] disabled:opacity-40 disabled:pointer-events-none ${k} ${className}`} />
}

export const Field = ({ label, ...p }) => (
  <label className="block">
    <span className="text-xs font-semibold uppercase tracking-wider text-beige/70">{label}</span>
    <input {...p} className="mt-1.5 w-full rounded-xl bg-white/8 ring-1 ring-white/15 px-4 py-3 text-cream placeholder:text-beige/40 outline-none focus:ring-lc-orange" />
  </label>
)

export const Card = ({ className = '', ...p }) => <div {...p} className={`rounded-2xl bg-pine ring-1 ring-white/10 p-4 ${className}`} />
