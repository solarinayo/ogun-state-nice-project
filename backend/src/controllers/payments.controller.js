const { z } = require('zod');
const db = require('../config/db');
const { EMAIL_RE, resolveCheckoutEmail } = require('../utils/checkout-email');

const initializeSchema = z.object({
  email: z.string().trim().max(255).optional(),
  amount_ngn: z.number().positive(),
  reference: z.string().min(8).max(64),
  purpose: z.enum(['equipment_booking', 'material_order']).optional(),
  item_title: z.string().max(200).optional(),
  vendor_name: z.string().max(200).optional(),
});

async function initializePaystack(req, res) {
  const secret = process.env.PAYSTACK_SECRET_KEY?.trim();
  if (!secret) {
    return res.status(503).json({
      error: { message: 'Paystack is not configured on the server (PAYSTACK_SECRET_KEY).' },
    });
  }

  const body = initializeSchema.parse(req.body);
  const amount = Math.round(body.amount_ngn * 100);

  let email = body.email;
  if (!EMAIL_RE.test(email || '')) {
    const { rows } = await db.query('SELECT email, full_name FROM users WHERE id = $1', [req.user.id]);
    email = resolveCheckoutEmail(rows[0]?.email, rows[0]?.full_name);
  } else {
    email = email.trim();
  }

  const payload = {
    email,
    amount,
    currency: 'NGN',
    reference: body.reference,
    channels: ['card', 'bank', 'ussd', 'qr', 'bank_transfer'],
    metadata: {
      escrow: 'ogun_nice',
      purpose: body.purpose,
      item_title: body.item_title,
      vendor_name: body.vendor_name,
      user_id: req.user?.id,
    },
  };

  const psRes = await fetch('https://api.paystack.co/transaction/initialize', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${secret}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  const data = await psRes.json().catch(() => null);
  if (!psRes.ok || !data?.status || !data?.data?.access_code) {
    return res.status(400).json({
      error: {
        message: data?.message || 'Paystack initialize failed',
      },
    });
  }

  return res.json({
    access_code: data.data.access_code,
    reference: data.data.reference,
    email,
  });
}

module.exports = {
  initializeSchema,
  initializePaystack,
};