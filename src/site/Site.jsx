import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { QRCodeSVG } from 'qrcode.react'
import { Download, QrCode, Smartphone, ShieldCheck, RefreshCw, ArrowRight, Plus, Minus, MapPin, Clock, Phone, Menu, X, Flame } from 'lucide-react'
import Logo, { Mark } from '../components/Logo'
import useReveal from '../components/useReveal'
import gym from '../data/gym.json'
import plans from '../data/plans.json'

const APK = 'lift-club.apk'
// HashRouter owns location.hash, so in-page links scroll by id instead of using #anchors.
const jump = (id) => (e) => { e.preventDefault(); document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }) }
const money = (n) => n.toLocaleString('en-KE')
const Reveal = ({ children, className = '', delay = 0 }) => (
  <div className={`reveal ${className}`} style={{ transitionDelay: delay + 'ms' }}>{children}</div>
)
const Eyebrow = ({ children }) => <p className="text-lc-orange font-bold tracking-[.25em] uppercase text-xs mb-4">{children}</p>

function Nav() {
  const [solid, setSolid] = useState(false)
  const [open, setOpen] = useState(false)
  useEffect(() => { const f = () => setSolid(scrollY > 40); f(); addEventListener('scroll', f); return () => removeEventListener('scroll', f) }, [])
  const links = [['Equipment', '#equipment'], ['Programs', '#programs'], ['Pricing', '#pricing'], ['App', '#app'], ['Visit', '#visit']]
  return (
    <header className={`fixed top-0 inset-x-0 z-50 transition ${solid || open ? 'bg-forest/90 backdrop-blur border-b border-white/10' : ''}`}>
      <div className="mx-auto max-w-7xl px-5 h-16 flex items-center justify-between">
        <a href="#/" onClick={jump('top')} aria-label="Lift Club home"><Logo size={36} /></a>
        <nav className="hidden md:flex gap-8 text-sm font-semibold text-beige/80">
          {links.map(([l, h]) => <a key={h} href="#/" onClick={jump(h.slice(1))} className="hover:text-lc-orange transition">{l}</a>)}
        </nav>
        <div className="flex items-center gap-2">
          <a href="#/" onClick={jump('app')} className="hidden sm:inline-flex items-center gap-2 rounded-full bg-lc-orange text-forest font-bold text-sm px-5 py-2.5 hover:bg-ember transition"><Download size={16} />Get the app</a>
          <button className="md:hidden p-2" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
        </div>
      </div>
      {open && <div className="md:hidden px-5 pb-5 grid gap-1">{[...links, ['Get the app', '#app']].map(([l, h]) => <a key={h} href="#/" onClick={(e) => { setOpen(false); jump(h.slice(1))(e) }} className="py-3 border-t border-white/10 font-semibold">{l}</a>)}</div>}
    </header>
  )
}

function Hero() {
  return (
    <section id="top" className="relative min-h-dvh flex items-end overflow-hidden grain">
      <video className="absolute inset-0 w-full h-full object-cover" autoPlay muted loop playsInline poster="media/hero-poster.jpg" aria-hidden="true">
        <source src="media/hero.mp4" type="video/mp4" />
      </video>
      <div className="absolute inset-0 bg-gradient-to-t from-forest via-forest/35 to-forest/10" />
      <div className="absolute inset-0 bg-gradient-to-r from-forest/70 via-transparent to-transparent" />
      <div className="relative mx-auto max-w-7xl w-full px-5 pb-16 pt-32">
        <p className="inline-flex items-center gap-2 rounded-full bg-white/10 backdrop-blur ring-1 ring-white/20 px-4 py-1.5 text-xs font-bold tracking-widest uppercase text-beige"><Flame size={14} className="text-lc-orange" /> Nairobi's strength club</p>
        <h1 className="display mt-6 text-[clamp(3.5rem,11vw,9.5rem)] max-w-5xl">Lift heavy.<br /><span className="text-lc-orange">Belong</span> here.</h1>
        <p className="mt-6 max-w-xl text-lg text-beige/85">Serious equipment, real coaching and a crowd that pushes you. Join in the app, pay with M-Pesa and walk in with a tap of your QR code.</p>
        <div className="mt-9 flex flex-wrap gap-3">
          <a href="#/" onClick={jump('app')} className="pulse inline-flex items-center gap-2 rounded-full bg-lc-orange text-forest font-bold px-8 py-4 hover:bg-ember transition"><Download size={18} />Get the Lift Club app</a>
          <a href="#/" onClick={jump('pricing')} className="inline-flex items-center gap-2 rounded-full ring-1 ring-white/40 backdrop-blur font-bold px-8 py-4 hover:bg-white/10 transition">See pricing <ArrowRight size={18} /></a>
        </div>
        <dl className="mt-14 grid grid-cols-3 max-w-2xl gap-6 border-t border-white/20 pt-6">
          {[['5am–10pm', 'Open daily'], ['QR', 'Tap-in entry'], ['KSh 200', 'A day, monthly']].map(([a, b]) => (
            <div key={b}><dt className="display text-2xl sm:text-4xl text-lc-orange">{a}</dt><dd className="text-xs sm:text-sm text-beige/70 mt-1">{b}</dd></div>
          ))}
        </dl>
      </div>
    </section>
  )
}

const WORDS = ['No excuses', 'Chalk up', 'One more rep', 'Earn it', 'Stronger daily', 'Show up', 'Lift together']
const Marquee = () => (
  <div className="bg-lc-orange text-forest overflow-hidden py-4 -rotate-1 scale-105 my-10" aria-hidden="true">
    <div className="marquee flex w-max gap-10 display text-3xl whitespace-nowrap">
      {[...WORDS, ...WORDS, ...WORDS, ...WORDS].map((w, i) => <span key={i} className="flex items-center gap-10">{w}<Mark size={26} /></span>)}
    </div>
  </div>
)

function Equipment() {
  return (
    <section id="equipment" className="mx-auto max-w-7xl px-5 py-24">
      <Reveal><Eyebrow>The floor</Eyebrow><h2 className="display text-5xl md:text-7xl max-w-3xl">Equipment that <span className="text-lc-orange">earns</span> your respect</h2></Reveal>
      <div className="mt-14 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {gym.equipment.map((e, i) => (
          <Reveal key={e.key} delay={(i % 3) * 100}>
            <article className="group relative aspect-[4/5] rounded-3xl overflow-hidden ring-1 ring-white/10">
              <video className="absolute inset-0 w-full h-full object-cover scale-105 group-hover:scale-100 transition duration-700" autoPlay muted loop playsInline poster={`media/${e.key}.jpg`} aria-hidden="true">
                <source src={`media/${e.key}.mp4`} type="video/mp4" />
              </video>
              <div className="absolute inset-0 bg-gradient-to-t from-forest via-forest/20 to-transparent" />
              <div className="absolute bottom-0 p-6">
                <span className="display text-lc-orange text-lg">0{i + 1}</span>
                <h3 className="display text-3xl mt-1">{e.title}</h3>
                <p className="text-sm text-beige/80 mt-2">{e.text}</p>
              </div>
            </article>
          </Reveal>
        ))}
      </div>
    </section>
  )
}

function Programs() {
  return (
    <section id="programs" className="bg-beige text-forest py-24">
      <div className="mx-auto max-w-7xl px-5 grid lg:grid-cols-2 gap-14 items-center">
        <Reveal>
          <Eyebrow>Train with a plan</Eyebrow>
          <h2 className="display text-5xl md:text-7xl">Four ways to get <span className="text-lc-green">stronger</span></h2>
          <p className="mt-6 text-forest/75 max-w-md">Coach-led sessions are included with every plan. Pick a lane, bring a friend, and let the numbers on the bar go up.</p>
          <blockquote className="mt-10 border-l-4 border-lc-orange pl-5 display text-3xl text-lc-green">“The iron never lies to you.”</blockquote>
        </Reveal>
        <div className="grid gap-4">
          {gym.programs.map((p, i) => (
            <Reveal key={p.name} delay={i * 80}>
              <div className="flex items-center justify-between rounded-2xl bg-forest text-cream p-6 hover:-translate-y-1 hover:ring-2 hover:ring-lc-orange transition">
                <div><h3 className="display text-3xl">{p.name}</h3><p className="text-sm text-beige/70 mt-1">{p.time}</p></div>
                <span className="text-xs font-bold uppercase tracking-wider px-3 py-1.5 rounded-full bg-lc-green">{p.level}</span>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

function Pricing() {
  return (
    <section id="pricing" className="mx-auto max-w-7xl px-5 py-24">
      <Reveal className="text-center"><Eyebrow>Membership</Eyebrow><h2 className="display text-5xl md:text-7xl">Simple pricing. <span className="text-lc-orange">KSh 6,000</span> a month.</h2>
        <p className="mt-5 text-beige/75 max-w-xl mx-auto">Everything else is the same rate, worked out for you. Stay longer, pay less per day.</p></Reveal>
      <div className="mt-14 grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {plans.map((p, i) => (
          <Reveal key={p.id} delay={i * 80}>
            <div className={`relative h-full rounded-3xl p-6 flex flex-col ${p.popular ? 'bg-lc-orange text-forest lg:-translate-y-4 shadow-2xl shadow-lc-orange/20' : 'bg-pine ring-1 ring-white/10'}`}>
              {p.popular && <span className="absolute -top-3 left-6 text-[10px] font-bold uppercase tracking-widest bg-forest text-lc-orange px-3 py-1 rounded-full">Most popular</span>}
              <h3 className="display text-2xl">{p.name}</h3>
              <p className="mt-4 display text-4xl"><span className="text-base font-sans font-bold align-top mr-1">KSh</span>{money(p.price)}</p>
              <p className={`text-sm mt-1 ${p.popular ? 'text-forest/70' : 'text-beige/60'}`}>{p.days} day{p.days > 1 ? 's' : ''} · KSh {p.perDay}/day</p>
              {p.save && <p className="mt-3 text-xs font-bold uppercase tracking-wider text-moss">{p.popular ? '' : `Save ${p.save}`}</p>}
              <p className={`mt-4 text-xs flex-1 ${p.popular ? 'text-forest/70' : 'text-beige/55'}`}>{p.note}</p>
              <a href="#/" onClick={jump('app')} className={`mt-6 text-center rounded-full font-bold py-3 text-sm ${p.popular ? 'bg-forest text-cream' : 'bg-white/10 hover:bg-lc-orange hover:text-forest transition'}`}>Join in the app</a>
            </div>
          </Reveal>
        ))}
      </div>
      <Reveal className="mt-10 rounded-2xl ring-1 ring-white/10 bg-pine p-5 text-sm text-beige/80 grid sm:grid-cols-3 gap-4 text-center">
        <p><b className="text-cream">6,000 ÷ 30</b> = KSh 200 a day</p>
        <p><b className="text-cream">6,000 × 12</b> = 72,000, <b className="text-lc-orange">annual saves KSh 14,400</b></p>
        <p>Pay with <b className="text-cream">M-Pesa</b> or cash at the desk</p>
      </Reveal>
    </section>
  )
}

function Phone_() {
  return (
    <div className="relative mx-auto w-64 rounded-[2.5rem] bg-black p-2.5 ring-1 ring-white/20 shadow-2xl rotate-3 hover:rotate-0 transition duration-500">
      <div className="rounded-[2rem] bg-forest p-4 pt-8">
        <Logo size={26} />
        <p className="text-[11px] text-beige/60 mt-4">Welcome back,</p><p className="display text-2xl">Amina</p>
        <div className="mt-3 rounded-2xl bg-beige p-3 text-center">
          <div className="flex justify-between text-[10px] font-bold text-forest mb-2"><span>LC-1001</span><span className="text-lc-green">● ACTIVE</span></div>
          <div className="bg-white p-2 rounded-xl w-fit mx-auto"><QRCodeSVG value="LC:LC-1001" size={120} fgColor="#0b2016" /></div>
        </div>
        <div className="mt-3 rounded-xl bg-pine p-3 text-xs"><div className="flex justify-between"><b>Monthly</b><span className="text-beige/60">18 days left</span></div><div className="mt-2 h-1.5 rounded bg-white/10"><div className="h-full w-3/5 rounded bg-lc-orange" /></div></div>
        <div className="mt-3 rounded-xl bg-lc-orange text-forest text-center text-xs font-bold py-2.5">Renew subscription</div>
      </div>
    </div>
  )
}

function AppSection() {
  const url = new URL(APK, location.href).href
  const feats = [[Smartphone, 'Join in minutes', 'Sign up, choose a plan and pay with M-Pesa from your phone.'], [QrCode, 'Your QR pass', 'One code to get in. No cards, no queues, no lost keyfobs.'], [RefreshCw, 'Renew in seconds', 'See days left and renew before you miss a session.'], [ShieldCheck, 'Always verified', 'Staff confirm every payment and member at the door.']]
  return (
    <section id="app" className="relative bg-lc-green py-24 overflow-hidden">
      <div className="absolute -right-40 -top-40 w-[40rem] h-[40rem] rounded-full border-[60px] border-white/5" />
      <div className="relative mx-auto max-w-7xl px-5 grid lg:grid-cols-2 gap-16 items-center">
        <Reveal>
          <Eyebrow><span className="text-beige">The Lift Club app</span></Eyebrow>
          <h2 className="display text-5xl md:text-7xl">Your membership, <span className="text-lc-orange">in your pocket</span></h2>
          <ul className="mt-8 grid sm:grid-cols-2 gap-6">
            {feats.map(([Icon, t, d]) => <li key={t}><Icon className="text-lc-orange mb-2" /><b className="block">{t}</b><span className="text-sm text-beige/80">{d}</span></li>)}
          </ul>
          <div className="mt-10 flex flex-wrap items-center gap-6">
            <a href={APK} download className="inline-flex items-center gap-3 rounded-full bg-forest px-8 py-4 font-bold hover:bg-black transition"><Download size={20} />Download for Android</a>
            <Link to="/app/login" className="font-bold underline underline-offset-4 decoration-lc-orange">Try the web demo</Link>
          </div>
          <div className="mt-8 flex items-center gap-4"><div className="bg-white p-2 rounded-xl"><QRCodeSVG value={url} size={84} fgColor="#0b2016" /></div><p className="text-sm text-beige/85 max-w-[14rem]">Scan with your phone camera to download the APK straight to your phone.</p></div>
        </Reveal>
        <Reveal delay={150}><Phone_ /></Reveal>
      </div>
    </section>
  )
}

function Voices() {
  return (
    <section className="mx-auto max-w-7xl px-5 py-24">
      <Reveal><Eyebrow>Members</Eyebrow><h2 className="display text-5xl md:text-6xl">Proof is in the <span className="text-lc-orange">reps</span></h2></Reveal>
      <div className="mt-12 grid md:grid-cols-3 gap-5">
        {gym.quotes.map((q, i) => (
          <Reveal key={q.n} delay={i * 100}>
            <figure className="h-full rounded-3xl bg-pine ring-1 ring-white/10 p-8">
              <span className="display text-6xl text-lc-orange leading-none">“</span>
              <blockquote className="text-lg -mt-2">{q.q}</blockquote>
              <figcaption className="mt-6 text-sm"><b>{q.n}</b><span className="text-beige/60"> · {q.t}</span></figcaption>
            </figure>
          </Reveal>
        ))}
      </div>
    </section>
  )
}

function Faq() {
  const [o, setO] = useState(0)
  return (
    <section className="mx-auto max-w-3xl px-5 pb-24">
      <Reveal><h2 className="display text-5xl text-center mb-10">Questions</h2></Reveal>
      {gym.faq.map((f, i) => (
        <div key={f.q} className="border-b border-white/15">
          <button onClick={() => setO(o === i ? -1 : i)} aria-expanded={o === i} className="w-full flex justify-between items-center py-5 text-left font-bold text-lg">{f.q}{o === i ? <Minus className="text-lc-orange" /> : <Plus className="text-lc-orange" />}</button>
          {o === i && <p className="pb-5 text-beige/75">{f.a}</p>}
        </div>
      ))}
    </section>
  )
}

function Visit() {
  return (
    <section id="visit" className="bg-beige text-forest py-24">
      <div className="mx-auto max-w-7xl px-5 grid md:grid-cols-2 gap-12 items-center">
        <Reveal>
          <h2 className="display text-5xl md:text-7xl">Come <span className="text-lc-green">lift</span> with us</h2>
          <ul className="mt-8 space-y-4 font-semibold">
            <li className="flex gap-3"><MapPin className="text-lc-orange shrink-0" />Waiyaki Way, Westlands, Nairobi</li>
            <li className="flex gap-3"><Clock className="text-lc-orange shrink-0" />Mon–Sat 5:00–22:00 · Sun 7:00–20:00</li>
            <li className="flex gap-3"><Phone className="text-lc-orange shrink-0" />+254 700 000 000</li>
          </ul>
          <a href="#/" onClick={jump('app')} className="mt-10 inline-flex items-center gap-2 rounded-full bg-forest text-cream font-bold px-8 py-4 hover:bg-lc-green transition"><Download size={18} />Install the app and join</a>
        </Reveal>
        <Reveal delay={120}><div className="aspect-[4/3] rounded-3xl bg-forest grid place-items-center text-center p-8 ring-8 ring-lc-green/20"><Mark size={110} /><p className="display text-3xl text-cream mt-4">Your first session<br /><span className="text-lc-orange">is waiting</span></p></div></Reveal>
      </div>
    </section>
  )
}

export default function Site() {
  useReveal()
  return (
    <div className="overflow-x-hidden">
      <Nav /><Hero /><Marquee /><Equipment /><Programs /><Pricing /><AppSection /><Voices /><Faq /><Visit />
      <footer className="py-10 px-5 text-center text-sm text-beige/60 flex flex-col items-center gap-3">
        <Logo size={32} />
        <p>© {new Date().getFullYear()} Lift Club. Train hard, stay consistent. · <Link to="/app/login" className="underline">Member app</Link></p>
      </footer>
    </div>
  )
}
