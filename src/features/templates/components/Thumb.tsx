import type { TemplateDef } from '@templates/docs/registry'
import { DocProvider } from '@templates/docs/kit'
import { defaultOpts, useUI } from '@templates/store/ui'

const MM = 3.7795
/** Live, scaled-down render of a template (first page) for the gallery. */
export function Thumb({ t, box = 230 }: { t: TemplateDef; box?: number }) {
  const lang = useUI((s) => s.lang)
  const opts = { ...defaultOpts, lang, stamp: t.id === 'invoice' ? ('paid' as const) : t.id === 'purchase-order' ? ('approved' as const) : ('none' as const) }
  const s = t.size(opts)
  const w = s.w * MM
  const h = (s.h === 'auto' ? (t.id === 'receipt' ? 200 : 170) : s.h) * MM
  const scale = Math.min(box / w, (box * 1.3) / h)
  return (
    <div style={{ width: w * scale, height: h * scale, overflow: 'hidden', position: 'relative', background: '#fff', borderRadius: 4 }}>
      <div style={{ transform: `scale(${scale})`, transformOrigin: 'top left', width: w, pointerEvents: 'none' }}>
        <DocProvider opts={opts}><t.Comp /></DocProvider>
      </div>
    </div>
  )
}
