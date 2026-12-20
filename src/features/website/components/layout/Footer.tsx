import * as React from 'react'
import { Link } from 'react-router'
import { motion } from 'framer-motion'
import { ArrowUpRight, Clock, Mail, MapPin, MessageCircle, Phone, Send, ArrowUp } from 'lucide-react'
import { toast } from 'sonner'
import { useL, useT } from '@website/i18n'
import { CONTACT, MODULES, PLANS } from '@website/data/site'
import { useUI } from '@website/store/ui'
import { Logo } from './Navbar'

export function Footer() {
  const t = useT()
  const L = useL()
  const lang = useUI((s) => s.lang)
  const [email, setEmail] = React.useState('')
  const year = new Date().getFullYear()

  return (
    <footer className="relative mt-10 overflow-hidden border-t border-line">
      {/* giant extruded wordmark */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 select-none overflow-hidden">
        <div className="footer-word font-display font-black leading-[.8] tracking-tighter">SomBill</div>
      </div>
      <div className="pointer-events-none absolute inset-0" style={{ background: 'radial-gradient(60% 50% at 50% 0%, rgba(188,0,7,.16), transparent 70%)' }} />

      <div className="relative mx-auto max-w-[1320px] px-5 pb-56 pt-20 md:px-8 md:pb-72">
        {/* top: newsletter + whatsapp */}
        <div className="slab beam mb-16 grid items-center gap-6 !rounded-[28px] p-6 md:grid-cols-[1.2fr_1fr] md:p-8">
          <div>
            <h3 className="font-display text-2xl font-bold md:text-3xl">{L('Hel war-cusbooneysiinta SomBill', 'Get SomBill product updates')}</h3>
            <p className="mt-1 text-sm text-muted">{L('Astaamo cusub, talooyin ganacsi iyo dalacsiin — bishii hal mar.', 'New features, business tips and offers — once a month.')}</p>
          </div>
          <form onSubmit={(e) => { e.preventDefault(); if (!/\S+@\S+\.\S+/.test(email)) return toast.error(L('Geli email sax ah', 'Enter a valid email')); toast.success(L('Waad ku biirtay! 🎉', 'You\'re subscribed! 🎉')); setEmail('') }} className="flex gap-2">
            <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@business.so" className="h-12 min-w-0 flex-1 rounded-2xl border border-line bg-surface-3 px-4 text-sm outline-none focus:border-accent/60" />
            <button className="btn-3d inline-flex h-12 cursor-pointer items-center gap-2 rounded-2xl px-5 text-sm font-bold"><Send className="size-4" />{L('Ku biir', 'Subscribe')}</button>
          </form>
        </div>

        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
          <div>
            <Logo />
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-fg-2">{t('footer.tag')}</p>
            <div className="mt-6 flex flex-wrap gap-2">
              {['EVC Plus', 'Sahal', 'eDahab', 'Premier', 'Visa'].map((p) => <span key={p} className="mono rounded-lg border border-line bg-surface-3 px-2.5 py-1 text-[11px] font-semibold text-fg-2">{p}</span>)}
            </div>
            <a href={CONTACT.whatsappHref} target="_blank" rel="noreferrer" className="mt-6 inline-flex items-center gap-3 rounded-2xl border border-[#25D366]/30 bg-[#25D366]/10 px-4 py-3 text-sm font-bold text-[#25D366] transition hover:bg-[#25D366]/20">
              <MessageCircle className="size-5" />{t('cta.whatsapp')}<ArrowUpRight className="size-4" />
            </a>
          </div>

          <div>
            <h4 className="foot-h">{t('footer.modules')}</h4>
            <ul className="space-y-2.5">
              {MODULES.slice(0, 7).map((m) => (
                <li key={m.key}><Link to={`/features#${m.key}`} className="foot-link">{m.title[lang]}</Link></li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="foot-h">{t('nav.pricing')} & {t('footer.company')}</h4>
            <ul className="space-y-2.5">
              {PLANS.map((p) => (
                <li key={p.key}><Link to="/pricing" className="foot-link">{p.name} <span className="mono text-muted">${p.price}{t('common.mo')}</span></Link></li>
              ))}
              <li><Link to="/about" className="foot-link">{t('nav.about')}</Link></li>
              <li><Link to="/collection" className="foot-link">{L('Bakhaarka Online (demo)', 'Online Storefront (demo)')}</Link></li>
              <li><Link to="/register" className="foot-link">{t('cta.register')}</Link></li>
              <li><Link to="/login" className="foot-link">{t('nav.login')}</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="foot-h">{t('footer.contact')}</h4>
            <ul className="space-y-3.5 text-sm">
              <li><a href={CONTACT.whatsappHref} target="_blank" rel="noreferrer" className="foot-row"><span className="foot-ico bg-[#25D366]/15 text-[#25D366]"><MessageCircle /></span>WhatsApp · <span className="mono">{CONTACT.whatsapp}</span></a></li>
              <li><a href={CONTACT.phoneHref} className="foot-row"><span className="foot-ico"><Phone /></span><span className="mono">{CONTACT.phone}</span></a></li>
              <li><a href={`mailto:${CONTACT.email}`} className="foot-row"><span className="foot-ico"><Mail /></span>{CONTACT.email}</a></li>
              <li className="foot-row"><span className="foot-ico"><MapPin /></span>{CONTACT.address[lang]}</li>
              <li className="foot-row"><span className="foot-ico"><Clock /></span>{CONTACT.hours[lang]}</li>
            </ul>
          </div>
        </div>

        <div className="mt-16 flex flex-col items-center justify-between gap-4 border-t border-line pt-6 text-xs text-muted md:flex-row">
          <p>© {year} SomBill ERP · {t('footer.rights')}</p>
          <div className="flex items-center gap-5">
            <a href="#" className="hover:text-fg">{L('Qaanuunka Asturnaanta', 'Privacy Policy')}</a>
            <a href="#" className="hover:text-fg">{L('Shuruudaha', 'Terms')}</a>
            <span className="inline-flex items-center gap-1.5"><span className="live-dot size-1.5 rounded-full bg-success text-success" />{L('Dhammaan nidaamyadu way shaqaynayaan', 'All systems operational')}</span>
          </div>
          <motion.button whileHover={{ y: -3 }} onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="grid size-10 cursor-pointer place-items-center rounded-xl border border-line bg-surface-3" aria-label="Back to top"><ArrowUp className="size-4" /></motion.button>
        </div>
      </div>
    </footer>
  )
}
