'use client';

import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Calculator, ChevronUp, MessageCircle, Send, X } from 'lucide-react';
import type { CatalogProduct } from '@/lib/marketplace-catalog';
import { rateLabel } from '@/lib/marketplace-catalog';
import { CatalogImage } from '@/components/marketplace/CatalogImage';
import { t as translate, type AppLocale } from '@/lib/i18n/messages';
import { fetchVendorAiReply } from '@/services/ai';
import { OGUN_COLORS } from '@/lib/brand';
import { vendorReply } from './vendor-chat-fallback';

export type ChatMessage = {
  id: string;
  from: 'me' | 'vendor';
  text: string;
  at: string;
};

function nowLabel() {
  return new Intl.DateTimeFormat('en-NG', { hour: 'numeric', minute: '2-digit' }).format(new Date());
}

function quickAsksFor(product: CatalogProduct): string[] {
  if (product.kind === 'material') {
    return [
      'Best price for bulk order?',
      'Can you deliver to Abeokuta?',
      'How soon can you supply?',
      'Minimum order quantity?',
      'Do you offer site drop-off?',
      'Any current promo?',
    ];
  }
  return [
    'Is this machine available next week?',
    'Best daily / hourly rate?',
    'Do you include an operator?',
    'Can you deliver and collect?',
    'What is the deposit?',
    'Any insurance required?',
  ];
}

/** Floating vendor chat — OGUN NICE green / forest palette, AI-assisted replies. */
export function VendorChatSheet({
  product,
  open,
  locale = 'en',
  onClose,
  onBook,
  onToast,
  showBookAction = true,
}: {
  product: CatalogProduct | null;
  open: boolean;
  locale?: AppLocale;
  onClose: () => void;
  onBook?: (product: CatalogProduct) => void;
  onToast?: (msg: string) => void;
  showBookAction?: boolean;
}) {
  const t = (key: string) => translate(locale, key);
  const titleId = useId();
  const endRef = useRef<HTMLDivElement | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState('');
  const [productId, setProductId] = useState<string | null>(null);
  const [quickOpen, setQuickOpen] = useState(true);
  const [typing, setTyping] = useState(false);

  const asks = useMemo(() => (product ? quickAsksFor(product) : []), [product]);
  const started = messages.some((m) => m.from === 'me');

  useEffect(() => {
    if (!open || !product) return;
    if (product.id !== productId) {
      setProductId(product.id);
      setMessages([]);
      setDraft('');
      setQuickOpen(true);
    }
  }, [open, product, productId]);

  useEffect(() => {
    if (!open) return;
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typing, open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  async function sendText(textRaw: string) {
    const text = textRaw.trim();
    if (!text || !product || typing) return;
    const mine: ChatMessage = { id: `m-${Date.now()}`, from: 'me', text, at: nowLabel() };
    setMessages((m) => [...m, mine]);
    setDraft('');
    onToast?.('Message sent');

    setTyping(true);
    const history = [...messages, mine].map((m) => ({
      role: m.from === 'me' ? ('user' as const) : ('assistant' as const),
      content: m.text,
    }));

    let replyText = vendorReply(product, text);
    try {
      const ai = await fetchVendorAiReply({
        locale,
        product,
        userMessage: text,
        history,
      });
      if (ai.reply) replyText = ai.reply;
    } catch {
      /* local fallback */
    } finally {
      setTyping(false);
    }

    setMessages((m) => [
      ...m,
      {
        id: `v-${Date.now()}`,
        from: 'vendor',
        text: replyText,
        at: nowLabel(),
      },
    ]);
  }

  return (
    <AnimatePresence>
      {open && product ? (
        <div className="fixed inset-0 z-[90] flex items-end justify-end p-3 sm:items-center sm:p-5">
          <motion.button
            type="button"
            aria-label="Close chat"
            className="absolute inset-0 bg-[rgb(21_73_45/0.45)]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />

          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            initial={{ x: 36, opacity: 0, scale: 0.98 }}
            animate={{ x: 0, opacity: 1, scale: 1 }}
            exit={{ x: 28, opacity: 0, scale: 0.98 }}
            transition={{ type: 'spring', bounce: 0.18, duration: 0.45 }}
            className="relative z-[1] flex h-[min(88dvh,720px)] w-full max-w-[400px] flex-col overflow-hidden rounded-[28px] bg-white text-slate-900 shadow-[0_24px_64px_-16px_rgba(21,73,45,0.4)]"
          >
            <header
              className="flex flex-none items-center gap-3 px-4 py-3.5 text-white"
              style={{ background: OGUN_COLORS.greenDeep }}
            >
              <span className="relative grid h-11 w-11 place-items-center overflow-hidden rounded-full bg-white/95 ring-2 ring-white/30">
                <CatalogImage
                  productId={product.id}
                  src={product.imageSrc}
                  alt=""
                  className="h-full w-full object-cover"
                />
              </span>
              <div className="min-w-0 flex-1">
                <p id={titleId} className="truncate text-[16px] font-semibold tracking-[-0.02em]">
                  {product.vendor}
                </p>
                <p className="truncate text-[12px] text-white/75">
                  {product.kind === 'material' ? 'Price · delivery · supply' : 'Rates · dates · delivery'}
                </p>
              </div>
              <div className="flex flex-none items-center gap-0.5">
                {showBookAction && onBook ? (
                  <button
                    type="button"
                    onClick={() => {
                      onBook(product);
                      onClose();
                    }}
                    className="grid h-9 w-9 place-items-center rounded-full text-white/80 transition hover:bg-white/10 hover:text-white"
                    aria-label={product.kind === 'material' ? 'Order now' : 'Book now'}
                  >
                    <Calculator className="h-[18px] w-[18px]" strokeWidth={1.75} />
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={onClose}
                  className="grid h-9 w-9 place-items-center rounded-full text-white/80 transition hover:bg-white/10 hover:text-white"
                  aria-label="Close"
                >
                  <X className="h-[18px] w-[18px]" strokeWidth={1.85} />
                </button>
              </div>
            </header>

            <div className="fy-scroll min-h-0 flex-1 overflow-y-auto bg-[#f7faf8] px-5 py-6">
              {!started ? (
                <div className="flex min-h-[42%] flex-col items-center justify-center px-2 text-center">
                  <MessageCircle className="mb-3 h-10 w-10 text-[#0AA516]" strokeWidth={1.6} />
                  <h2 className="text-[22px] font-semibold tracking-[-0.03em] text-[#15492D]">
                    {t('chat.with')} {product.vendor.split(' ')[0]}
                  </h2>
                  <p className="mt-2 max-w-[18rem] text-[15px] leading-relaxed text-slate-600">
                    {product.kind === 'material' ? t('chat.intro.mat') : t('chat.intro.eq')}
                  </p>
                  <p className="mt-4 rounded-full bg-[#0AA516]/12 px-3 py-1.5 text-[13px] font-semibold text-[#15492D]">
                    {t('chat.listed')} {rateLabel(product)}
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {messages.map((m) => (
                    <div key={m.id} className={`flex ${m.from === 'me' ? 'justify-end' : 'justify-start'}`}>
                      <div
                        className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-[15px] leading-snug ${
                          m.from === 'me'
                            ? 'rounded-br-md text-white'
                            : 'rounded-bl-md border border-[#0AA516]/15 bg-white text-[#15492D]'
                        }`}
                        style={m.from === 'me' ? { background: OGUN_COLORS.green } : undefined}
                      >
                        <p>{m.text}</p>
                        <p className={`mt-1 text-[10px] ${m.from === 'me' ? 'text-white/70' : 'text-slate-400'}`}>
                          {m.at}
                        </p>
                      </div>
                    </div>
                  ))}
                  {typing ? (
                    <p className="text-[13px] text-slate-500" aria-live="polite">
                      {t('chat.typing')}
                    </p>
                  ) : null}
                  <div ref={endRef} />
                </div>
              )}
            </div>

            <div className="flex-none border-t border-[#0AA516]/12 bg-white px-4 pb-[max(0.85rem,env(safe-area-inset-bottom))] pt-3">
              <button
                type="button"
                onClick={() => setQuickOpen((v) => !v)}
                className="mb-2 flex w-full items-center justify-between text-[11px] font-semibold uppercase tracking-[0.08em] text-[#15492D]/70"
              >
                {t('chat.quickAsks')}
                <ChevronUp
                  className={`h-3.5 w-3.5 transition-transform ${quickOpen ? '' : 'rotate-180'}`}
                  strokeWidth={2.2}
                />
              </button>

              <AnimatePresence initial={false}>
                {quickOpen ? (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="mb-3 flex flex-wrap gap-2">
                      {asks.map((ask) => (
                        <button
                          key={ask}
                          type="button"
                          onClick={() => void sendText(ask)}
                          className="min-h-10 rounded-full border border-[#0AA516]/35 bg-[#0AA516]/8 px-3 py-2 text-left text-[13px] font-medium text-[#15492D] transition hover:border-[#0AA516] hover:bg-[#0AA516]/15"
                        >
                          {ask}
                        </button>
                      ))}
                    </div>
                  </motion.div>
                ) : null}
              </AnimatePresence>

              <form
                className="flex items-center gap-2"
                onSubmit={(e) => {
                  e.preventDefault();
                  void sendText(draft);
                }}
              >
                <input
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder={
                    product.kind === 'material' ? t('chat.placeholder.mat') : t('chat.placeholder.eq')
                  }
                  className="h-12 min-w-0 flex-1 rounded-full border border-[#0AA516]/25 bg-white px-4 text-[15px] text-slate-800 outline-none placeholder:text-slate-400 focus:border-[#0AA516] focus:ring-2 focus:ring-[#0AA516]/25"
                />
                <button
                  type="submit"
                  disabled={!draft.trim() || typing}
                  className="grid h-12 w-12 flex-none place-items-center rounded-full text-white transition hover:brightness-95 disabled:opacity-45"
                  style={{ background: OGUN_COLORS.green }}
                  aria-label={t('chat.send')}
                >
                  <Send className="h-[18px] w-[18px]" strokeWidth={2} />
                </button>
              </form>
            </div>
          </motion.aside>
        </div>
      ) : null}
    </AnimatePresence>
  );
}