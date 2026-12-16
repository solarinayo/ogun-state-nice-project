function firstModel(envKey, fallback) {
  const raw = process.env[envKey]?.trim();
  if (!raw) return fallback;
  return raw.split(',')[0].trim() || fallback;
}

async function groqChat(messages, system) {
  const key = process.env.GROQ_API_KEY?.trim();
  if (!key) return null;
  const model = firstModel('GROQ_MODELS', 'openai/gpt-oss-20b');
  const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${key}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model,
      temperature: 0.4,
      max_tokens: 320,
      messages: [{ role: 'system', content: system }, ...messages],
    }),
  });
  const data = await res.json().catch(() => null);
  const text = data?.choices?.[0]?.message?.content?.trim();
  return text || null;
}

async function openRouterChat(messages, system) {
  const key = process.env.OPENROUTER_API_KEY?.trim();
  if (!key) return null;
  const model = firstModel('OPENROUTER_MODELS', 'openrouter/free');
  const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${key}`,
      'Content-Type': 'application/json',
      'HTTP-Referer': 'https://ogun-nice.local',
      'X-Title': 'Sourceam',
    },
    body: JSON.stringify({
      model,
      temperature: 0.4,
      max_tokens: 320,
      messages: [{ role: 'system', content: system }, ...messages],
    }),
  });
  const data = await res.json().catch(() => null);
  const text = data?.choices?.[0]?.message?.content?.trim();
  return text || null;
}

async function geminiChat(messages, system) {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key) return null;
  const model = firstModel('GEMINI_MODELS', 'gemini-2.0-flash');
  const contents = [
    { role: 'user', parts: [{ text: system }] },
    ...messages.map((m) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content }],
    })),
  ];
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(key)}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents,
      generationConfig: { maxOutputTokens: 320, temperature: 0.4 },
    }),
  });
  const data = await res.json().catch(() => null);
  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
  return text || null;
}

/**
 * @param {{ locale: string, product: object, history: {role: string, content: string}[], userMessage: string }} input
 */
async function generateVendorReply(input) {
  const { locale, product, history, userMessage } = input;
  const langNote =
    locale === 'yo'
      ? 'Yorùbá (with brief English for money/terms)'
      : locale === 'ha'
        ? 'Hausa (with brief English for money/terms)'
        : locale === 'ig'
          ? 'Igbo (with brief English for money/terms)'
          : 'clear Nigerian English';

  const system = `You are ${product.vendor}, a verified vendor on Sourceam marketplace in Ogun State, Nigeria.
Product: ${product.title}. Kind: ${product.kind}. Location: ${product.location}. Rate hint: ${product.rate_hint}.
Reply in ${langNote}. Audience is adults 25+ — use plain words, short sentences, no slang overload.
Be helpful about price, delivery, availability, deposits. Stay factual; if unsure, invite them to confirm dates on booking.
Do not mention you are AI. Max 3 sentences.`;

  const messages = [
    ...history.slice(-6).map((m) => ({ role: m.role, content: m.content })),
    { role: 'user', content: userMessage },
  ];

  const reply =
    (await groqChat(messages, system)) ||
    (await openRouterChat(messages, system)) ||
    (await geminiChat(messages, system));

  return reply;
}

async function generateLandingReply(input) {
  const { locale, history, userMessage } = input;
  const langNote =
    locale === 'yo'
      ? 'Yorùbá with brief English for money/terms'
      : locale === 'ha'
        ? 'Hausa with brief English for money/terms'
        : locale === 'ig'
          ? 'Igbo with brief English for money/terms'
          : 'clear Nigerian English';

  const system = `You are Sourceam Guide for Sourceam — Ogun State marketplace for verified equipment hire and raw materials.
Explain: browse listings, book with escrow (Paystack), chat vendors before pay, track delivery/hire in dashboard, vendor verification.
Reply in ${langNote}. Short (max 4 sentences). Do not say you are AI.`;

  const messages = [
    ...history.slice(-8).map((m) => ({ role: m.role, content: m.content })),
    { role: 'user', content: userMessage },
  ];

  return (
    (await groqChat(messages, system)) ||
    (await openRouterChat(messages, system)) ||
    (await geminiChat(messages, system))
  );
}

module.exports = { generateVendorReply, generateLandingReply };