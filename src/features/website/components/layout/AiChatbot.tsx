// Website Live AI Chatbot Widget — connected to POST /api/v1/ai/public-chat.
import * as React from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Send, Sparkles, X } from 'lucide-react'
import { useL } from '@website/i18n'
import { useUI } from '@website/store/ui'
import { sombillApi } from '@/lib/sombill-api'

interface Msg {
  role: 'user' | 'ai'
  text: string
}

export function WebsiteAiChatbot() {
  const L = useL()
  const lang = useUI((s) => s.lang)
  const [open, setOpen] = React.useState(false)
  const [input, setInput] = React.useState('')
  const [busy, setBusy] = React.useState(false)
  const [msgs, setMsgs] = React.useState<Msg[]>([
    {
      role: 'ai',
      text: L(
        'Salaan! Waxaan ahay **SomBill AI**. I weydii qiimaha, ZAAD/eDahab/EVC, ama sida loo qabsado demo.',
        'Hi! I am **SomBill AI**. Ask me about pricing, ZAAD/eDahab/EVC payments, multi-branch ERP, or booking a demo.',
      ),
    },
  ])

  const send = async (text?: string) => {
    const message = (text ?? input).trim()
    if (!message || busy) return
    setInput('')
    setMsgs((prev) => [...prev, { role: 'user', text: message }])
    setBusy(true)
    try {
      const res = await sombillApi.post<{ reply: string }>('/ai/public-chat', { message, lang })
      setMsgs((prev) => [...prev, { role: 'ai', text: res.reply }])
    } catch {
      setMsgs((prev) => [
        ...prev,
        {
          role: 'ai',
          text: L(
            'Waxaa nagu soo xidhiidhi kartaa WhatsApp +252 63 848 6667 si degdeg ah.',
            'You can reach our team directly on WhatsApp at +252 63 848 6667.',
          ),
        },
      ])
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <motion.button
        type="button"
        onClick={() => setOpen((v) => !v)}
        whileHover={{ scale: 1.06, y: -2 }}
        className="btn-3d fixed bottom-20 right-5 z-40 flex h-12 cursor-pointer items-center gap-2 rounded-full px-4 text-xs font-extrabold shadow-2xl"
        aria-label="SomBill AI Assistant"
      >
        <Sparkles className="size-4" />
        <span className="hidden sm:inline">SomBill AI</span>
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.95 }}
            className="slab fixed bottom-36 right-5 z-50 flex h-[440px] w-[min(360px,calc(100vw-24px))] flex-col overflow-hidden !rounded-[26px] !p-0 shadow-2xl"
          >
            <div className="flex items-center justify-between bg-brand-gradient px-4 py-3 text-white">
              <div className="flex items-center gap-2">
                <Sparkles className="size-4" />
                <div>
                  <div className="font-display text-sm font-extrabold leading-tight">SomBill AI</div>
                  <div className="text-[10px] opacity-85">{L('Kaaliyaha Tooska ah · 24/7', 'Live ERP Assistant · 24/7')}</div>
                </div>
              </div>
              <button type="button" onClick={() => setOpen(false)} className="cursor-pointer rounded-lg p-1 hover:bg-white/15">
                <X className="size-4" />
              </button>
            </div>

            <div className="flex-1 space-y-2.5 overflow-y-auto p-3.5 text-xs">
              <div className="flex flex-wrap gap-1.5">
                {[
                  L('Waa immisa qiimuhu?', 'What are the pricing plans?'),
                  L('ZAAD & eDahab ma shaqeeyaan?', 'Do you support ZAAD & eDahab?'),
                  L('Sideen demo u qabsadaa?', 'How do I book a demo?'),
                ].map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => void send(q)}
                    className="cursor-pointer rounded-xl border border-line bg-surface-3 px-2.5 py-1 text-[11px] font-semibold text-fg-2 hover:border-accent"
                  >
                    {q}
                  </button>
                ))}
              </div>
              {msgs.map((m, i) => (
                <div
                  key={i}
                  className={`rounded-2xl px-3 py-2.5 leading-relaxed ${
                    m.role === 'user'
                      ? 'ml-8 bg-brand-gradient text-white'
                      : 'mr-4 border border-line bg-surface-3 text-fg'
                  }`}
                >
                  {m.text}
                </div>
              ))}
              {busy && <div className="mr-8 rounded-2xl border border-line bg-surface-3 px-3 py-2 text-muted">SomBill AI…</div>}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault()
                void send()
              }}
              className="flex items-center gap-2 border-t border-line bg-surface-2 p-2.5"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={L('Qor su\'aashaada…', 'Ask SomBill AI…')}
                className="h-9 flex-1 rounded-xl border border-line bg-surface-3 px-3 text-xs text-fg outline-none focus:border-accent"
              />
              <button
                type="submit"
                disabled={busy || !input.trim()}
                className="btn-3d grid size-9 shrink-0 cursor-pointer place-items-center rounded-xl disabled:opacity-50"
              >
                <Send className="size-3.5" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
