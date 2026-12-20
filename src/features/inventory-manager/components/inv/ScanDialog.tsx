import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { Camera, ScanLine, Zap } from 'lucide-react'
import { Dialog } from '@inventory/components/ui/overlays'
import { Badge, Button } from '@inventory/components/ui/primitives'
import { useInv } from '@inventory/store/inv'
import { useL } from '@inventory/i18n'

/** Camera barcode / QR scanner (html5-qrcode) with a demo fallback when no camera is available. */
export function ScanDialog({ open, onOpenChange, onCode }: { open: boolean; onOpenChange: (v: boolean) => void; onCode: (code: string) => void }) {
  const L = useL()
  const [status, setStatus] = useState<'starting' | 'live' | 'nocam'>('starting')
  const stopRef = useRef<() => void>(() => {})
  useEffect(() => {
    if (!open) return
    let cancelled = false
    setStatus('starting')
    const t = setTimeout(async () => {
      try {
        if (!navigator.mediaDevices?.getUserMedia) throw new Error('no camera')
        const { Html5Qrcode } = await import('html5-qrcode')
        if (cancelled) return
        const q = new Html5Qrcode('sb-scan-region')
        await q.start({ facingMode: 'environment' }, { fps: 12, qrbox: { width: 260, height: 140 } }, (txt) => { onCode(txt); q.stop().catch(() => {}); onOpenChange(false) }, () => {})
        stopRef.current = () => { q.stop().catch(() => {}) }
        setStatus('live')
      } catch { if (!cancelled) setStatus('nocam') }
    }, 250)
    return () => { cancelled = true; clearTimeout(t); stopRef.current() }
  }, [open, onCode, onOpenChange])

  const simulate = () => {
    const products = useInv.getState().products; const p = products[Math.floor(Math.random() * products.length)]!
    const v = p.variants.find((x) => (x.stock.wh ?? 0) > 0) ?? p.variants[0]!
    onCode(v.barcode); onOpenChange(false)
  }
  return (
    <Dialog open={open} onOpenChange={onOpenChange} icon={<Camera className="size-5" />} title={L('Scan barcode / QR', 'Scan barcode / QR')} description={L('Kamarada u jeedi barcode-ka alaabta ama QR-ka rasiidka.', 'Point the camera at a product barcode or a receipt QR.')} className="max-w-lg"
      footer={<><Button variant="ghost" onClick={() => onOpenChange(false)}>{L('Xidh', 'Close')}</Button><Button variant="primary" onClick={simulate}><Zap />{L('Scan tijaabo (demo)', 'Demo scan')}</Button></>}>
      <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-line bg-black">
        <div id="sb-scan-region" className="absolute inset-0 [&_video]:h-full [&_video]:w-full [&_video]:object-cover" />
        {status !== 'live' && (
          <div className="absolute inset-0 grid place-items-center" style={{ background: 'radial-gradient(circle at 50% 40%, #2a1210, #080404)' }}>
            <div className="text-center">
              <ScanLine className="mx-auto size-12 text-accent" />
              <div className="mt-2 text-sm text-white/80">{status === 'starting' ? L('Kamarada waa la shidayaa…', 'Starting camera…') : L('Kamarad lama helin — isticmaal scanner-ka USB ama demo', 'No camera found — use the USB scanner or demo')}</div>
            </div>
          </div>
        )}
        <div className="pointer-events-none absolute inset-[18%_12%] rounded-xl border-2 border-accent/80 shadow-[0_0_0_9999px_rgba(0,0,0,.35)]">
          {['-left-1 -top-1 border-l-4 border-t-4', '-right-1 -top-1 border-r-4 border-t-4', '-bottom-1 -left-1 border-b-4 border-l-4', '-bottom-1 -right-1 border-b-4 border-r-4'].map((c) => <span key={c} className={`absolute size-6 rounded-sm border-white ${c}`} />)}
          <motion.div animate={{ top: ['8%', '88%', '8%'] }} transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }} className="absolute inset-x-2 h-0.5 bg-[#ff3b2f] shadow-[0_0_16px_4px_rgba(255,59,47,.8)]" />
        </div>
        <div className="absolute left-3 top-3"><Badge tone={status === 'live' ? 'success' : 'warning'} dot>{status === 'live' ? 'LIVE' : 'html5-qrcode'}</Badge></div>
      </div>
    </Dialog>
  )
}
