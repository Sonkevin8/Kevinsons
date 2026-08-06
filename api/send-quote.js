const RESEND_API_URL = 'https://api.resend.com/emails';
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 20;
const MIN_FORM_FILL_MS = 500;

const sanitize = value => String(value || '').trim();
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const rateLimitStore = globalThis.__quoteRateLimitStore || new Map();

globalThis.__quoteRateLimitStore = rateLimitStore;

const escapeHtml = value =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const json = (res, status, payload) => {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(payload));
};

const getClientIp = req => {
  const forwardedFor = req.headers['x-forwarded-for'];

  if (typeof forwardedFor === 'string' && forwardedFor.length > 0) {
    return forwardedFor.split(',')[0].trim();
  }

  return req.socket?.remoteAddress || 'unknown';
};

const isRateLimited = ip => {
  const now = Date.now();
  const previousHits = rateLimitStore.get(ip) || [];
  const recentHits = previousHits.filter(timestamp => now - timestamp < RATE_LIMIT_WINDOW_MS);

  if (recentHits.length >= RATE_LIMIT_MAX_REQUESTS) {
    rateLimitStore.set(ip, recentHits);
    return true;
  }

  recentHits.push(now);
  rateLimitStore.set(ip, recentHits);
  return false;
};

module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    return json(res, 405, { error: 'Method not allowed.' });
  }

  const apiKey = process.env.RESEND_API_KEY;
  const fromEmail = process.env.QUOTE_FROM_EMAIL;
  const fallbackToEmail = process.env.QUOTE_TO_EMAIL;

  if (!apiKey || !fromEmail) {
    return json(res, 500, { error: 'Email service is not configured yet.' });
  }

  const { name, email, message, company, formStartedAt } = req.body || {};
  const senderName = sanitize(name);
  const senderEmail = sanitize(email);
  const quoteMessage = sanitize(message);
  const honeypotValue = sanitize(company);
  const formStartedAtMs = Number(formStartedAt);
  const recipientEmail = sanitize(fallbackToEmail);
  const ip = getClientIp(req);

  if (honeypotValue) {
    return json(res, 200, { ok: true });
  }

  if (!Number.isFinite(formStartedAtMs) || Date.now() - formStartedAtMs < MIN_FORM_FILL_MS) {
    return json(res, 400, { error: 'Please wait a moment before submitting the form.' });
  }

  if (isRateLimited(ip)) {
    return json(res, 429, { error: 'Too many requests. Please try again in a few minutes.' });
  }

  if (!senderName || !senderEmail || !quoteMessage || !recipientEmail) {
    return json(res, 400, { error: 'Please complete all required fields.' });
  }

  if (!emailPattern.test(senderEmail)) {
    return json(res, 400, { error: 'Please enter a valid email address.' });
  }

  const subject = `Quote Request from ${senderName}`;
  const safeName = escapeHtml(senderName);
  const safeEmail = escapeHtml(senderEmail);
  const safeMessage = escapeHtml(quoteMessage).replace(/\n/g, '<br/>');
  const html = [
    '<h2>New Maintenance Quote Request</h2>',
    `<p><strong>Name:</strong> ${safeName}</p>`,
    `<p><strong>Email:</strong> ${safeEmail}</p>`,
    '<p><strong>Message:</strong></p>',
    `<p>${safeMessage}</p>`,
  ].join('');

  try {
    const response = await fetch(RESEND_API_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [recipientEmail],
        reply_to: senderEmail,
        subject,
        html,
      }),
    });

    const rawBody = await response.text();
    let parsedBody = null;

    try {
      parsedBody = rawBody ? JSON.parse(rawBody) : null;
    } catch {
      parsedBody = null;
    }

    if (!response.ok) {
      return json(res, 502, { error: `Email provider error: ${rawBody || response.statusText}` });
    }

    if (parsedBody?.id) {
      console.log(`Resend accepted message id: ${parsedBody.id}`);
    }

    return json(res, 200, { ok: true, provider: 'resend', id: parsedBody?.id || null });
  } catch (error) {
    return json(res, 500, { error: error.message || 'Unable to send email.' });
  }
};
