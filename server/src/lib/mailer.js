import nodemailer from 'nodemailer';

// Recipients come from the environment only — never hardcoded.
// MAIL_TO_SOFTWARE  -> where software requests go
// MAIL_TO_ACCOUNTING -> where accounting requests go
// MAIL_MODE=log (default when SMTP is not configured) records the intended
// recipient without sending, so nothing is lost while addresses are pending.

const CATEGORY_TO_ENV = {
  SOFTWARE: 'MAIL_TO_SOFTWARE',
  ACCOUNTING: 'MAIL_TO_ACCOUNTING',
};

let transporter = null;

function getTransporter() {
  if (transporter) return transporter;
  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT || 587);
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  if (!host || !user || !pass) return null;
  transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  });
  return transporter;
}

export function recipientForCategory(category) {
  const key = CATEGORY_TO_ENV[category] || null;
  const raw = key ? process.env[key] : '';
  const list = String(raw || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  return { envKey: key, recipients: list };
}

function buildBody({ request, service, category }) {
  const lines = [
    `New ${category === 'ACCOUNTING' ? 'accounting' : 'software'} service request`,
    '',
    `Name: ${request.customerName}`,
    `Phone: ${request.phone}`,
    `Email: ${request.email}`,
    `Service: ${request.serviceName}${service ? ` (${service.slug})` : ''}`,
    `Category: ${category || 'unclassified'}`,
    `Preferred contact: ${request.preferredMethod || 'EMAIL'}`,
    request.budget ? `Budget: ${request.budget}` : null,
    '',
    'Message:',
    request.description,
    '',
    `Request ID: ${request.id}`,
    `Received: ${new Date(request.createdAt || Date.now()).toISOString()}`,
  ].filter(Boolean);
  return lines.join('\n');
}

export async function notifyServiceRequest({ request, service, category }) {
  const { envKey, recipients } = recipientForCategory(category);
  const mode = (process.env.MAIL_MODE || (getTransporter() ? 'live' : 'log')).toLowerCase();

  if (!envKey) {
    console.warn(`[mail] request ${request.id}: service category unknown, no recipient configured`);
    return { delivered: false, reason: 'unknown_category', to: [] };
  }
  if (recipients.length === 0) {
    console.warn(`[mail] request ${request.id}: ${envKey} is empty, nothing sent`);
    return { delivered: false, reason: 'no_recipient_configured', to: [] };
  }

  const subject = `[MMA Zone] ${category === 'ACCOUNTING' ? 'Accounting' : 'Software'} request — ${request.customerName}`;
  const text = buildBody({ request, service, category });

  if (mode !== 'live') {
    console.log(`[mail:log] would send request ${request.id} to ${recipients.join(', ')} (${envKey})\n${text}`);
    return { delivered: false, reason: 'log_mode', to: recipients };
  }

  const tx = getTransporter();
  if (!tx) {
    console.warn(`[mail] request ${request.id}: MAIL_MODE=live but SMTP is not configured`);
    return { delivered: false, reason: 'smtp_not_configured', to: recipients };
  }

  try {
    await tx.sendMail({
      from: process.env.MAIL_FROM || process.env.SMTP_USER,
      to: recipients.join(', '),
      replyTo: request.email,
      subject,
      text,
    });
    console.log(`[mail] request ${request.id} delivered to ${recipients.join(', ')}`);
    return { delivered: true, to: recipients };
  } catch (err) {
    console.error(`[mail] request ${request.id} failed: ${err.message}`);
    return { delivered: false, reason: 'send_failed', to: recipients };
  }
}
