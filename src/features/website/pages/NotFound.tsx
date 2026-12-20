import { Link } from 'react-router'
import { motion } from 'framer-motion'
import { ArrowLeft } from 'lucide-react'
import { useL } from '@website/i18n'

export default function NotFoundPage() {
  const L = useL()
  return (
    <section className="grid min-h-[90vh] place-items-center px-5 pt-24 text-center">
      <div>
        <motion.div initial={{ rotateX: 90, opacity: 0 }} animate={{ rotateX: 0, opacity: 1 }} transition={{ type: 'spring', stiffness: 60 }} style={{ transformPerspective: 800 }} className="extrude-brand font-display text-[10rem] font-black leading-none md:text-[16rem]">404</motion.div>
        <h1 className="font-display text-3xl font-bold">{L('Boggan lama helin', 'Page not found')}</h1>
        <p className="mt-2 text-muted">{L('Waxaa laga yaabaa in la raray ama aanu jirin.', 'It may have moved or never existed.')}</p>
        <Link to="/" className="btn-3d mt-8 inline-flex h-12 items-center gap-2 rounded-2xl px-6 font-bold"><ArrowLeft className="size-4" />{L('Ku noqo Hoyga', 'Back home')}</Link>
      </div>
    </section>
  )
}
