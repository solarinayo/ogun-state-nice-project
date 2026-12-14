const { z } = require('zod');
const { generateVendorReply } = require('../services/ai-vendor-reply');

const vendorReplySchema = z.object({
  locale: z.enum(['en', 'yo', 'ha', 'ig']).default('en'),
  product: z.object({
    title: z.string().min(1).max(200),
    kind: z.enum(['equipment', 'material']),
    vendor: z.string().min(1).max(120),
    location: z.string().max(120),
    rate_hint: z.string().max(120),
  }),
  history: z
    .array(
      z.object({
        role: z.enum(['user', 'assistant']),
        content: z.string().max(2000),
      }),
    )
    .max(12)
    .default([]),
  user_message: z.string().min(1).max(1000),
});

function fallbackReply(product, locale) {
  const openers = {
    en: `Thanks for your message about ${product.title}.`,
    yo: `O ṣeun fún ìbéèrè rẹ nípa ${product.title}.`,
    ha: `Na gode da tambayar ku game da ${product.title}.`,
    ig: `Daalụ maka otu ajụjụ gị maka ${product.title}.`,
  };
  const tail = ` Listed ${product.rate_hint} — share quantity or dates and we'll confirm.`;
  return (openers[locale] || openers.en) + tail;
}

async function vendorReply(req, res) {
  const body = vendorReplySchema.parse(req.body);
  const product = {
    title: body.product.title,
    kind: body.product.kind,
    vendor: body.product.vendor,
    location: body.product.location,
    rate_hint: body.product.rate_hint,
  };

  let text;
  try {
    text = await generateVendorReply({
      locale: body.locale,
      product,
      history: body.history,
      userMessage: body.user_message,
    });
  } catch {
    text = null;
  }

  return res.json({
    reply: text || fallbackReply(product, body.locale),
    ai: Boolean(text),
  });
}

module.exports = { vendorReplySchema, vendorReply };