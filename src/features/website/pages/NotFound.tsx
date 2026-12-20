import { Link } from 'react-router'
import { motion } from 'framer-motion'
import { ArrowLeft, Search } from 'lucide-react'
import { useL } from '@website/i18n'
import { useUI } from '@website/store/ui'
import { PAGES } from '@website/data/nav'

export default function NotFoundPage() {
  const L = useL()
  const lang = useUI((s) => s.lang)
  const setCmdOpen = useUI((s) => s.setCmdOpen)
  const popular = PAGES.filter((p) => ['/features', '/solutions', '/pricing', '/help', '/demo', '/contact'].includes(p.to))
  return (
    <section className="grid min-h-[90vh] place-items-center px-5 pt-24 text-center">
      <div>
        <motion.div initial={{ rotateX: 90, opacity: 0 }} animate={{ rotateX: 0, opacity: 1 }} transition={{ type: 'spring', stiffness: 60 }} style={{ transformPerspective: 800 }} className="extrude-brand font-display text-[10rem] font-black leading-none md:text-[16rem]">404</motion.div>
        <h1 className="font-display text-3xl font-bold">{L('Boggan lama helin', 'Page not found')}</h1>
        <p className="mt-2 text-muted">{L('Waxaa laga yaabaa in la raray ama aanu jirin.', 'It may have moved or never existed.')}</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link to="/" className="btn-3d inline-flex h-12 items-center gap-2 rounded-2xl px-6 font-bold"><ArrowLeft className="size-4" />{L('Ku noqo Hoyga', 'Back home')}</Link>
          <button onClick={() => setCmdOpen(true)} className="x-btn-ghost h-12 cursor-pointer rounded-2xl px-5"><Search className="size-4" />{L('Raadi', 'Search')} <span className="x-kbd inline-grid">Ctrl K</span></button>
        </div>
        <div className="mx-auto mt-10 grid max-w-xl grid-cols-2 gap-2 sm:grid-cols-3">
          {popular.map((p) => (
            <Link key={p.to} to={p.to} className="flex items-center gap-2 rounded-2xl border border-line bg-surface-3 px-3 py-3 text-sm font-semibold transition hover:border-line-strong"><span className="x-ico-soft !size-8"><p.icon /></span>{p.title[lang]}</Link>
          ))}
        </div>
      </div>
    </section>
  )
}
