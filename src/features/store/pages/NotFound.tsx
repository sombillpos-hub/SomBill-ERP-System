import { Link } from 'react-router'
import { motion } from 'framer-motion'
import { useL } from '@store/i18n'
import { ProductFigure } from '@store/components/store/ProductFigure'

export default function NotFoundPage() {
  const L = useL()
  return (
    <section className="mx-auto grid min-h-[70vh] max-w-3xl place-items-center px-5 text-center">
      <div>
        <motion.div animate={{ rotate: [-8, 8, -8], y: [0, -12, 0] }} transition={{ repeat: Infinity, duration: 4 }} className="mx-auto w-64"><ProductFigure kind="sneaker" color="#C1121F" className="w-full drop-shadow-[0_30px_30px_rgba(0,0,0,.5)]" /></motion.div>
        <div className="mt-4 font-display text-8xl font-black"><span className="extrude-brand">404</span></div>
        <h1 className="mt-2 font-display text-3xl font-bold">{L('Kabahan lama helin…', 'This one walked away…')}</h1>
        <p className="mt-2 text-muted">{L('Boggaan ma jiro. Isku day dukaanka.', 'That page doesn\'t exist. Try the shop instead.')}</p>
        <Link to="/store/shop" className="btn-3d mt-6 inline-flex h-12 items-center rounded-2xl px-6 font-bold">{L('Dukaanka', 'Go to shop')}</Link>
      </div>
    </section>
  )
}
