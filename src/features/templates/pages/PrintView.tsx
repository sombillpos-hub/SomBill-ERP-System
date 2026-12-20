import { useEffect, useMemo } from 'react'
import { useParams, useSearchParams } from 'react-router'
import { findT } from '@templates/docs/registry'
import { DocProvider } from '@templates/docs/kit'
import { defaultOpts, type DocOpts } from '@templates/store/ui'

/** Clean print route used by headless Chrome (scripts/export-pdfs.mjs) and the ERP backend:
 *  /print/invoice?lang=so|en|bi&ink=full|eco|mono&stamp=paid&w=80|58&label=sheet|roll&dual=1&qr=1 */
export default function PrintView() {
  const { id } = useParams()
  const [q] = useSearchParams()
  const t = findT(id)
  const opts: DocOpts = useMemo(() => ({
    ...defaultOpts,
    lang: (q.get('lang') as DocOpts['lang']) ?? 'so',
    ink: (q.get('ink') as DocOpts['ink']) ?? 'full',
    stamp: (q.get('stamp') as DocOpts['stamp']) ?? 'none',
    width: q.get('w') === '58' ? 58 : 80,
    labelKind: q.get('label') === 'roll' ? 'roll' : 'sheet',
    dual: q.get('dual') !== '0',
    qr: q.get('qr') !== '0',
  }), [q])
  useEffect(() => {
    document.documentElement.classList.remove('dark')
    document.body.style.background = '#fff'
    document.fonts.ready.then(() => setTimeout(() => { (window as unknown as { __ready: boolean }).__ready = true }, 300))
  }, [])
  if (!t) return <div style={{ padding: 40 }}>Unknown template</div>
  const s = t.size(opts)
  return (
    <>
      <style>{`@page { size: ${s.w}mm ${s.h === 'auto' ? '297mm' : s.h + 'mm'}; margin: 0 } html,body{background:#fff!important;margin:0} .doc-page + .doc-page{margin-top:0!important}`}</style>
      <DocProvider opts={opts}><t.Comp /></DocProvider>
    </>
  )
}
