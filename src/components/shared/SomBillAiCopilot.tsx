// SomBill AI Pro Suite Drawer — AI CFO Copilot, Purchase Invoice OCR Scanner, and Anti-Fraud Risk Brief.
// Respects Super Admin per-tenant AI ON/OFF module switch via useModuleEnabled('ai').
import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Bot, FileScan, RefreshCw, Send, ShieldAlert, ShieldCheck, Sparkles, X } from 'lucide-react';
import { toast } from 'sonner';
import { useModuleEnabled } from '@/components/auth/SubscriptionGuard';
import { ImageUploadField } from '@/components/shared/ImageUploadField';
import { sombillApi } from '@/lib/sombill-api';
import { useUI } from '@website/store/ui';

type AiTab = 'copilot' | 'ocr' | 'fraud';

interface ChatMsg {
  role: 'user' | 'ai';
  text: string;
  meta?: string;
}

interface FraudReport {
  riskScore: number;
  status: 'healthy' | 'elevated';
  alerts: Array<{ severity: string; title: string; detail: string }>;
  checkedAt: string;
}

const QUICK_PROMPTS = [
  { so: 'Warbixin CFO ka bixi iibka & deynta bishan', en: 'Give me a live CFO brief on sales, expenses & receivables' },
  { so: 'Yaa deynta ugu badan nagu leh?', en: 'How should we reduce overdue customer credit (Deyn)?' },
  { so: 'Talooyin faa\'iido kordhin ah', en: 'Top 3 margin optimization actions for our branches' },
];

export function SomBillAiCopilot() {
  const aiEnabled = useModuleEnabled('ai');
  const lang = useUI((s) => s.lang);
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<AiTab>('copilot');

  // Copilot chat state
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      role: 'ai',
      text: lang === 'so'
        ? 'Ku soo dhawoow **SomBill AI CFO Copilot**! I weydii wax kasta oo ku saabsan iibka, deynta (AR), kharashaadka, ama laamaha shirkaddaada.'
        : 'Welcome to **SomBill AI CFO Copilot**! Ask me anything about your live sales, expenses, customer credit (Deyn), or branch performance.',
    },
  ]);
  const [prompt, setPrompt] = useState('');
  const [asking, setAsking] = useState(false);

  // OCR state
  const [ocrImg, setOcrImg] = useState<string | null>(null);
  const [ocrBusy, setOcrBusy] = useState(false);
  const [ocrResult, setOcrResult] = useState<Record<string, unknown> | null>(null);
  const [ocrEngine, setOcrEngine] = useState('');

  // Anti-fraud state
  const [fraud, setFraud] = useState<FraudReport | null>(null);
  const [fraudBusy, setFraudBusy] = useState(false);

  if (!aiEnabled) return null;

  const askCopilot = async (q?: string) => {
    const question = (q ?? prompt).trim();
    if (!question || asking) return;
    setPrompt('');
    setMessages((prev) => [...prev, { role: 'user', text: question }]);
    setAsking(true);
    try {
      const res = await sombillApi.post<{ answer: string; engine: string }>('/ai/copilot', { question, lang });
      setMessages((prev) => [...prev, { role: 'ai', text: res.answer, meta: res.engine }]);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'SomBill AI unavailable');
    } finally {
      setAsking(false);
    }
  };

  const runOcr = async () => {
    if (!ocrImg || ocrBusy) return;
    setOcrBusy(true);
    try {
      const res = await sombillApi.post<{ extracted: Record<string, unknown>; engine: string }>('/ai/ocr-invoice', {
        imageDataUrl: ocrImg,
      });
      setOcrResult(res.extracted);
      setOcrEngine(res.engine);
      toast.success('Invoice scanned by SomBill AI');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'OCR scan failed');
    } finally {
      setOcrBusy(false);
    }
  };

  const runFraudCheck = async () => {
    setFraudBusy(true);
    try {
      const res = await sombillApi.get<FraudReport>('/ai/anti-fraud');
      setFraud(res);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Anti-Fraud scan failed');
    } finally {
      setFraudBusy(false);
    }
  };

  return (
    <>
      {/* Floating SomBill AI Launcher */}
      <button
        type="button"
        onClick={() => {
          setOpen(true);
          if (!fraud) void runFraudCheck();
        }}
        className="btn-3d fixed bottom-5 right-5 z-40 inline-flex h-12 cursor-pointer items-center gap-2 rounded-2xl px-4 text-xs font-extrabold shadow-2xl"
      >
        <Sparkles className="size-4" />
        <span>SomBill AI</span>
      </button>

      <AnimatePresence>
        {open && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
              className="fixed inset-0 z-[150] bg-black/40 backdrop-blur-xs"
            />
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 320, damping: 32 }}
              className="fixed inset-y-0 right-0 z-[151] flex w-full max-w-md flex-col border-l border-line bg-surface-2 shadow-2xl"
            >
              {/* Header */}
              <div className="flex items-center justify-between border-b border-line p-4">
                <div className="flex items-center gap-2.5">
                  <div className="cube size-9 [&_svg]:size-4">
                    <Sparkles />
                  </div>
                  <div>
                    <div className="font-display text-base font-extrabold">SomBill AI Pro Suite</div>
                    <div className="text-[11px] text-muted">CFO Copilot · Invoice OCR · Anti-Fraud</div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="grid size-8 cursor-pointer place-items-center rounded-lg text-muted hover:bg-surface-3 hover:text-fg"
                >
                  <X className="size-4" />
                </button>
              </div>

              {/* Tabs */}
              <div className="grid grid-cols-3 gap-1.5 border-b border-line p-3">
                {[
                  { id: 'copilot' as const, label: 'CFO Copilot', icon: Bot },
                  { id: 'ocr' as const, label: 'Invoice OCR', icon: FileScan },
                  { id: 'fraud' as const, label: 'Anti-Fraud', icon: ShieldAlert },
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      setTab(t.id);
                      if (t.id === 'fraud' && !fraud) void runFraudCheck();
                    }}
                    className={`inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-xl text-xs font-bold transition ${
                      tab === t.id
                        ? 'bg-brand-gradient text-white shadow-[0_2px_0_#7f0005]'
                        : 'border border-line bg-surface-3 text-muted hover:text-fg'
                    }`}
                  >
                    <t.icon className="size-3.5" />
                    {t.label}
                  </button>
                ))}
              </div>

              {/* Body */}
              <div className="flex-1 overflow-y-auto p-4">
                {tab === 'copilot' && (
                  <div className="space-y-3">
                    <div className="flex flex-wrap gap-1.5">
                      {QUICK_PROMPTS.map((q) => (
                        <button
                          key={q.en}
                          type="button"
                          onClick={() => void askCopilot(lang === 'so' ? q.so : q.en)}
                          className="cursor-pointer rounded-xl border border-line bg-surface-3 px-2.5 py-1.5 text-left text-[11px] font-semibold text-fg-2 hover:border-accent hover:text-fg"
                        >
                          ✦ {lang === 'so' ? q.so : q.en}
                        </button>
                      ))}
                    </div>

                    <div className="space-y-3 pt-1">
                      {messages.map((m, idx) => (
                        <div
                          key={idx}
                          className={`rounded-2xl p-3.5 text-xs leading-relaxed whitespace-pre-line ${
                            m.role === 'user'
                              ? 'ml-8 bg-brand-gradient text-white'
                              : 'mr-4 border border-line bg-surface-3 text-fg'
                          }`}
                        >
                          {m.text}
                          {m.meta && <div className="mt-2 text-[10px] opacity-65">{m.meta}</div>}
                        </div>
                      ))}
                      {asking && (
                        <div className="mr-8 rounded-2xl border border-line bg-surface-3 p-3 text-xs text-muted">
                          SomBill AI is analyzing live Supabase data…
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {tab === 'ocr' && (
                  <div className="space-y-4">
                    <ImageUploadField
                      label="Supplier Invoice / Receipt Photo"
                      value={ocrImg}
                      onChange={setOcrImg}
                      maxPx={800}
                      helper="Upload any supplier bill photo to extract supplier, total & line items"
                    />
                    <button
                      type="button"
                      disabled={!ocrImg || ocrBusy}
                      onClick={() => void runOcr()}
                      className="btn-3d inline-flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-xl text-xs font-bold disabled:opacity-50"
                    >
                      <FileScan className="size-4" />
                      {ocrBusy ? 'Scanning with SomBill AI…' : 'Extract Invoice Data'}
                    </button>

                    {ocrResult && (
                      <div className="space-y-2 rounded-2xl border border-success/30 bg-success/8 p-4 text-xs">
                        <div className="flex items-center justify-between font-bold text-success">
                          <span>Extracted Successfully</span>
                          <span className="mono text-[10px] text-muted">{ocrEngine}</span>
                        </div>
                        <pre className="mono max-h-64 overflow-auto rounded-xl bg-surface-2 p-3 text-[11px] text-fg">
                          {JSON.stringify(ocrResult, null, 2)}
                        </pre>
                      </div>
                    )}
                  </div>
                )}

                {tab === 'fraud' && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between rounded-2xl border border-line bg-surface-3 p-4">
                      <div>
                        <div className="text-[11px] font-bold uppercase tracking-wider text-muted">
                          Live Risk Score
                        </div>
                        <div className="mono mt-1 text-3xl font-black text-fg">
                          {fraud ? `${fraud.riskScore}/100` : '—'}
                        </div>
                      </div>
                      <button
                        type="button"
                        disabled={fraudBusy}
                        onClick={() => void runFraudCheck()}
                        className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-line bg-surface-2 px-3 text-xs font-bold hover:border-accent"
                      >
                        <RefreshCw className={`size-3.5 ${fraudBusy ? 'animate-spin' : ''}`} />
                        Rescan
                      </button>
                    </div>

                    {fraud?.alerts.map((a, i) => (
                      <div key={i} className="rounded-2xl border border-line bg-surface-3/60 p-3.5">
                        <div className="flex items-center gap-2 text-xs font-bold">
                          {a.severity === 'high' ? (
                            <ShieldAlert className="size-4 text-danger" />
                          ) : (
                            <ShieldCheck className="size-4 text-success" />
                          )}
                          <span>{a.title}</span>
                        </div>
                        <p className="mt-1 text-xs text-muted">{a.detail}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Chat Input Footer */}
              {tab === 'copilot' && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    void askCopilot();
                  }}
                  className="flex items-center gap-2 border-t border-line p-3"
                >
                  <input
                    type="text"
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder={lang === 'so' ? 'Weydii SomBill AI CFO…' : 'Ask SomBill AI CFO…'}
                    className="h-10 flex-1 rounded-xl border border-line bg-surface-3 px-3 text-xs text-fg outline-none focus:border-accent"
                  />
                  <button
                    type="submit"
                    disabled={asking || !prompt.trim()}
                    className="btn-3d grid size-10 shrink-0 cursor-pointer place-items-center rounded-xl disabled:opacity-50"
                  >
                    <Send className="size-4" />
                  </button>
                </form>
              )}
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
