'use client';

import { useState } from 'react';
import { Loader2, MessageCircle, Send } from 'lucide-react';
import { api } from '@/services/api';
import type { AppLocale } from '@/lib/i18n/messages';

const QUICK = [
  'How does escrow work?',
  'Can I hire an excavator in Abeokuta?',
  'How do I order cement in bulk?',
  'Are vendors verified?',
];

export function LandingAssistant({ locale = 'en' }: { locale?: AppLocale }) {
  const [messages, setMessages] = useState<{ from: 'user' | 'guide'; text: string }[]>([
    {
      from: 'guide',
      text: 'Ask anything about equipment hire, materials, escrow, or getting started on Sourceam.',
    },
  ]);
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);

  async function send(textRaw: string) {
    const text = textRaw.trim();
    if (!text || busy) return;
    setDraft('');
    setMessages((m) => [...m, { from: 'user', text }]);
    setBusy(true);
    try {
      const history = messages
        .filter((m) => m.from === 'user' || m.from === 'guide')
        .slice(-10)
        .map((m) => ({
          role: m.from === 'user' ? ('user' as const) : ('assistant' as const),
          content: m.text,
        }));
      const res = await api<{ reply: string }>('/ai/landing-help', {
        method: 'POST',
        body: JSON.stringify({
          locale,
          history,
          user_message: text,
        }),
      });
      setMessages((m) => [...m, { from: 'guide', text: res.reply }]);
    } catch {
      setMessages((m) => [
        ...m,
        {
          from: 'guide',
          text: 'Sign in to the dashboard to browse verified listings, book machines, or order materials with Paystack escrow.',
        },
      ]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="container-page mt-14">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
        <div className="flex items-center gap-2 text-[#0AA516]">
          <MessageCircle className="h-5 w-5" aria-hidden />
          <h2 className="text-lg font-bold text-slate-900">Sourceam Guide · AI help</h2>
        </div>
        <p className="mt-1 text-sm text-slate-600">Questions about hire, materials, payments, or verification.</p>

        <div className="mt-4 max-h-52 space-y-2 overflow-y-auto rounded-xl bg-slate-50 p-3 text-sm">
          {messages.map((m, i) => (
            <p
              key={`${i}-${m.from}`}
              className={m.from === 'user' ? 'text-right font-medium text-[#15492D]' : 'text-slate-700'}
            >
              {m.text}
            </p>
          ))}
          {busy ? (
            <p className="flex items-center gap-2 text-slate-500">
              <Loader2 className="h-4 w-4 animate-spin" />
              Thinking…
            </p>
          ) : null}
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          {QUICK.map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => void send(q)}
              className="rounded-full border border-[#0AA516]/30 bg-[#0AA516]/5 px-3 py-1 text-xs font-semibold text-[#15492D]"
            >
              {q}
            </button>
          ))}
        </div>

        <form
          className="mt-4 flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            void send(draft);
          }}
        >
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Type your question…"
            className="h-11 min-w-0 flex-1 rounded-full border border-slate-200 px-4 text-sm outline-none focus:border-[#0AA516] focus:ring-2 focus:ring-[#0AA516]/20"
          />
          <button
            type="submit"
            disabled={busy}
            className="grid h-11 w-11 place-items-center rounded-full bg-[#0AA516] text-white disabled:opacity-60"
            aria-label="Send"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      </div>
    </section>
  );
}