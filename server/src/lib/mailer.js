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

// Accounting requests go to the accountants on WhatsApp. A server-side WhatsApp
// send is not free, so the API returns a wa.me link with the request pre-filled
// and the client offers it as a button. Numbers live in the environment.
function normalizeWhatsAppNumber(raw) {
  const digits = String(raw || '').replace(/[^0-9]/g, '');
  if (!digits) return null;
  if (digits.startsWith('00')) return digits.slice(2);
  if (digits.startsWith('0')) return `20${digits.slice(1)}`;
  return digits;
}

// These numbers are published on the site's contact page, so they are safe
// defaults. Environment variables override them when set.
const WHATSAPP_DEFAULTS = {
  SOFTWARE: '201004995155',
  ACCOUNTING: '201065471234,201095604095',
};

export function whatsAppTargets(category = 'ACCOUNTING') {
  const envKey = category === 'SOFTWARE' ? 'WHATSAPP_SOFTWARE' : 'WHATSAPP_ACCOUNTING';
  const raw = process.env[envKey] || WHATSAPP_DEFAULTS[category] || '';
  return String(raw)
    .split(',')
    .map((n) => normalizeWhatsAppNumber(n))
    .filter(Boolean);
}

export function buildWhatsAppLinks({ request, service, category = 'ACCOUNTING' }) {
  const targets = whatsAppTargets(category);
  if (targets.length === 0) return [];
  const text = [
    'MMA Zone — طلب خدمة محاسبية جديد',
    '',
    `الاسم: ${request.customerName}`,
    `الموبايل: ${request.phone}`,
    `الإيميل: ${request.email}`,
    `الخدمة: ${request.serviceName}`,
    request.budget ? `الميزانية: ${request.budget}` : null,
    '',
    request.description,
    '',
    `رقم الطلب: ${request.id}`,
  ].filter(Boolean).join('\n');
  return targets.map((number) => ({
    number,
    url: `https://wa.me/${number}?text=${encodeURIComponent(text)}`,
  }));
}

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
  if (category === 'ACCOUNTING') {
    const links = buildWhatsAppLinks({ request, service, category });
    if (links.length === 0) {
      console.warn(`[notify] request ${request.id}: WHATSAPP_ACCOUNTING is empty, stored only`);
      return { channel: 'whatsapp', delivered: false, reason: 'no_recipient_configured', to: [], whatsappLinks: [] };
    }
    console.log(`[notify] request ${request.id}: accounting -> WhatsApp ${links.map((l) => l.number).join(', ')} (link handed to client)`);
    return { channel: 'whatsapp', delivered: false, reason: 'client_link', to: links.map((l) => l.number), whatsappLinks: links };
  }

  const { envKey, recipients } = recipientForCategory(category);
  const mode = (process.env.MAIL_MODE || (getTransporter() ? 'live' : 'log')).toLowerCase();

  if (!envKey) {
    console.warn(`[mail] request ${request.id}: service category unknown, no recipient configured`);
    return { channel: 'email', delivered: false, reason: 'unknown_category', to: [], whatsappLinks: [] };
  }
  if (recipients.length === 0) {
    console.warn(`[mail] request ${request.id}: ${envKey} is empty, nothing sent`);
    return { channel: 'email', delivered: false, reason: 'no_recipient_configured', to: [], whatsappLinks: [] };
  }

  const subject = `[MMA Zone] ${category === 'ACCOUNTING' ? 'Accounting' : 'Software'} request — ${request.customerName}`;
  const text = buildBody({ request, service, category });

  if (mode !== 'live') {
    console.log(`[mail:log] would send request ${request.id} to ${recipients.join(', ')} (${envKey})\n${text}`);
    return { channel: 'email', delivered: false, reason: 'log_mode', to: recipients, whatsappLinks: buildWhatsAppLinks({ request, service, category }) };
  }

  const tx = getTransporter();
  if (!tx) {
    console.warn(`[mail] request ${request.id}: MAIL_MODE=live but SMTP is not configured`);
    return { channel: 'email', delivered: false, reason: 'smtp_not_configured', to: recipients, whatsappLinks: buildWhatsAppLinks({ request, service, category }) };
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
    return { channel: 'email', delivered: true, to: recipients, whatsappLinks: buildWhatsAppLinks({ request, service, category }) };
  } catch (err) {
    console.error(`[mail] request ${request.id} failed: ${err.message}`);
    return { channel: 'email', delivered: false, reason: 'send_failed', to: recipients, whatsappLinks: [] };
  }
}
