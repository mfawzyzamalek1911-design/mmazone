// Every service request is delivered by email from the site itself.
// Recipients are configuration, one list per category:
//   MAIL_TO_SOFTWARE   -> who receives software requests (the owner)
//   MAIL_TO_ACCOUNTING -> who receives accounting requests (the accountants)
// Until the accounting addresses are known, MAIL_TO_ACCOUNTING stays empty and
// accounting requests fall back to MAIL_TO_SOFTWARE, with the intended people
// named in the subject and body so nobody has to guess who it was for.
//
// Sending is switched on by SMTP_HOST/SMTP_USER/SMTP_PASS (or MAIL_MODE=live).
// With no SMTP configured the mailer records the message in the log instead of
// sending, so nothing is lost while credentials are pending.

// Human-facing reference: #0001, #0002 ... The database assigns the number
// (autoincrement column), so it stays unique under concurrent submissions.
export function formatRef(refNo) {
  return refNo ? `#${String(refNo).padStart(4, '0')}` : '';
}

const CATEGORY_TO_ENV = {
  SOFTWARE: 'MAIL_TO_SOFTWARE',
  ACCOUNTING: 'MAIL_TO_ACCOUNTING',
};

const CATEGORY_LABEL = {
  SOFTWARE: { ar: 'برمجيات', en: 'Software' },
  ACCOUNTING: { ar: 'محاسبة', en: 'Accounting' },
};

const INTENDED_PEOPLE = {
  SOFTWARE: { ar: 'محمود عيسي', en: 'Mahmoud Eissa' },
  ACCOUNTING: { ar: 'محمد فوزي وعبدالفتاح حامد', en: 'Mohamed Fawzy & Abdelfattah Hamed' },
};

function parseList(raw) {
  return String(raw || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

export function recipientForCategory(category) {
  const envKey = CATEGORY_TO_ENV[category] || null;
  const own = envKey ? parseList(process.env[envKey]) : [];
  if (own.length > 0) return { envKey, recipients: own, fallback: false };
  const fallback = parseList(process.env.MAIL_TO_SOFTWARE);
  return { envKey, recipients: fallback, fallback: fallback.length > 0 };
}

function formatWhen(date) {
  const d = date instanceof Date ? date : new Date(date || Date.now());
  return new Intl.DateTimeFormat('en-GB', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Africa/Cairo',
  }).format(d);
}

function buildSubject({ request, category, fallback }) {
  const label = CATEGORY_LABEL[category] || { ar: 'خدمة', en: 'Service' };
  const people = INTENDED_PEOPLE[category];
  const forWhom = people ? ` (لـ ${people.ar})` : '';
  const note = fallback && category === 'ACCOUNTING' ? ' — يرجى تحويلها للمحاسبة' : '';
  return `[MMA Zone] طلب ${label.ar} ${formatRef(request.refNo)} — ${request.customerName}${forWhom}${note}`;
}

function buildText({ request, service, category, fallback }) {
  const label = CATEGORY_LABEL[category] || { ar: 'خدمة', en: 'Service' };
  const people = INTENDED_PEOPLE[category];
  const lines = [
    'طلب خدمة جديد من موقع MMA Zone',
    '--------------------------------',
    `النوع: ${label.ar}`,
    people ? `المطلوب منه: ${people.ar}` : null,
    fallback && category === 'ACCOUNTING'
      ? 'ملاحظة: إيميلات المحاسبة لم تُضبط بعد، فوصل الطلب إلى إيميل المالك.'
      : null,
    '',
    `الخدمة: ${request.serviceName}${service ? ` (${service.slug})` : ''}`,
    `العميل: ${request.customerName}`,
    `الموبايل: ${request.phone}`,
    `الإيميل: ${request.email}`,
    `طريقة التواصل المفضلة: ${request.preferredMethod || 'EMAIL'}`,
    request.budget ? `الميزانية: ${request.budget}` : null,
    `الوقت: ${formatWhen(request.createdAt)} (توقيت القاهرة)`,
    `رقم الطلب: ${formatRef(request.refNo) || request.id}`,
    '',
    'الرسالة:',
    request.description,
  ].filter((line) => line !== null);
  return lines.join('\n');
}

function buildHtml({ request, service, category, fallback }) {
  const label = CATEGORY_LABEL[category] || { ar: 'خدمة', en: 'Service' };
  const people = INTENDED_PEOPLE[category];
  const row = (k, v) =>
    v
      ? `<tr><td style="padding:6px 12px;color:#64748b;font-size:13px;white-space:nowrap">${k}</td><td style="padding:6px 12px;color:#0f172a;font-size:14px">${v}</td></tr>`
      : '';
  return `<div dir="rtl" style="font-family:Segoe UI,Tahoma,Arial,sans-serif;background:#f8fafc;padding:24px">
  <div style="max-width:640px;margin:0 auto;background:#ffffff;border:1px solid #e2e8f0;border-radius:12px;overflow:hidden">
    <div style="background:#0b1220;color:#ffffff;padding:16px 20px">
      <div style="font-size:18px;font-weight:700">طلب خدمة جديد</div>
      <div style="font-size:13px;color:#94a3b8;margin-top:4px">MMA Zone — Technology &amp; Business Solutions</div>
    </div>
    <table style="width:100%;border-collapse:collapse">
      ${row('النوع', `${label.ar}`)}
      ${people ? row('المطلوب منه', people.ar) : ''}
      ${row('الخدمة', `${request.serviceName}${service ? ` <span style="color:#94a3b8">(${service.slug})</span>` : ''}`)}
      ${row('العميل', request.customerName)}
      ${row('الموبايل', `<span dir="ltr">${request.phone}</span>`)}
      ${row('الإيميل', `<span dir="ltr">${request.email}</span>`)}
      ${row('طريقة التواصل المفضلة', request.preferredMethod || 'EMAIL')}
      ${request.budget ? row('الميزانية', request.budget) : ''}
      ${row('الوقت', `${formatWhen(request.createdAt)} (توقيت القاهرة)`)}
      ${row('رقم الطلب', `<span dir="ltr">${formatRef(request.refNo) || request.id}</span>`)}
    </table>
    <div style="padding:4px 20px 20px">
      <div style="font-size:13px;color:#64748b;margin:12px 0 6px">الرسالة</div>
      <div style="white-space:pre-wrap;background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:12px;font-size:14px;color:#0f172a">${request.description}</div>
    </div>
    ${
      fallback && category === 'ACCOUNTING'
        ? '<div style="padding:0 20px 20px;font-size:12px;color:#b45309">إيميلات المحاسبة لم تُضبط بعد، فوصل الطلب إلى إيميل المالك.</div>'
        : ''
    }
  </div>
</div>`;
}

// Sending goes over HTTPS through Resend's API (port 443). Outbound SMTP is
// blocked on this host, so an HTTP API is the only reliable path.
async function sendEmail({ to, subject, text, html, replyTo }) {
  const key = process.env.RESEND_API_KEY;
  if (!key) return { ok: false, reason: 'no_api_key' };
  const from = process.env.MAIL_FROM || 'MMA Zone <onboarding@resend.dev>';
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${key}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ from, to: Array.isArray(to) ? to : [to], subject, text, html, reply_to: replyTo || undefined }),
      signal: AbortSignal.timeout(15000),
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) {
      return { ok: false, reason: 'provider_error', status: res.status, message: body?.message || res.statusText };
    }
    return { ok: true, id: body?.id };
  } catch (err) {
    return { ok: false, reason: 'send_failed', message: err.message };
  }
}

export async function notifyServiceRequest({ request, service, category }) {
  const cat = category === 'ACCOUNTING' ? 'ACCOUNTING' : 'SOFTWARE';
  const { envKey, recipients, fallback } = recipientForCategory(cat);

  if (recipients.length === 0) {
    console.warn(`[mail] request ${request.id}: no recipient configured for ${cat} (${envKey} and MAIL_TO_SOFTWARE are empty)`);
    return { channel: 'email', delivered: false, reason: 'no_recipient_configured', to: [] };
  }

  const subject = buildSubject({ request, category: cat, fallback });
  const text = buildText({ request, service, category: cat, fallback });
  const html = buildHtml({ request, service, category: cat, fallback });

  const mode = (process.env.MAIL_MODE || (process.env.RESEND_API_KEY ? 'live' : 'log')).toLowerCase();
  if (mode !== 'live') {
    console.log(`[mail:log] would send request ${request.id} to ${recipients.join(', ')}\n${text}`);
    return { channel: 'email', delivered: false, reason: 'log_mode', to: recipients };
  }

  const result = await sendEmail({ to: recipients, subject, text, html, replyTo: request.email });
  if (result.ok) {
    console.log(`[mail] request ${request.id} sent to ${recipients.join(', ')} (id ${result.id})`);
    return { channel: 'email', delivered: true, to: recipients, subject };
  }
  console.error(`[mail] request ${request.id} failed: ${result.reason} ${result.message || ''}`);
  return { channel: 'email', delivered: false, reason: result.reason, to: recipients, error: result.message };
}


// Automatic acknowledgement to the customer who submitted the form, so the
// first reply comes from the site instead of waiting for a manual email.
// Resend only delivers to arbitrary recipients once a domain is verified
// (onboarding@resend.dev is restricted to the account owner), so this stays off
// until MAIL_CUSTOMER_ACK=on and MAIL_FROM points at a verified domain.
export function customerAckReady() {
  const from = process.env.MAIL_FROM || '';
  const flag = (process.env.MAIL_CUSTOMER_ACK || '').toLowerCase();
  return flag === 'on' && Boolean(from) && !from.includes('resend.dev');
}

function buildCustomerAckText({ request, service }) {
  const ref = formatRef(request.refNo) || request.id;
  return [
    `${request.customerName}، أهلاً بك في MMA Zone.`,
    '',
    'وصلنا طلبك وسجّلناه، وهذا تأكيد الاستلام:',
    `رقم الطلب: ${ref}`,
    `الخدمة: ${request.serviceName}${service ? ` (${service.slug})` : ''}`,
    `الوقت: ${formatWhen(request.createdAt)} (توقيت القاهرة)`,
    '',
    'هنراجع الطلب ونرد عليك خلال يوم عمل واحد على هذا الإيميل أو على رقم الموبايل اللي كتبته.',
    'لو حابب تضيف أي تفاصيل، رد على الإيميل ده وهيوصلنا مباشرة.',
    '',
    'MMA Zone — Technology & Business Solutions',
    'كابيتال مول، خلف المحكمة، التجمع الخامس، القاهرة الجديدة، القاهرة',
  ].join('\n');
}

function buildCustomerAckHtml({ request, service }) {
  const ref = formatRef(request.refNo) || request.id;
  const row = (k, v) =>
    `<tr><td style="padding:6px 12px;color:#5e88b8;font-size:13px;white-space:nowrap">${k}</td><td style="padding:6px 12px;color:#0f172a;font-size:14px">${v}</td></tr>`;
  return `<div dir="rtl" style="font-family:Segoe UI,Tahoma,Arial,sans-serif;background:#eef4fc;padding:24px">
  <div style="max-width:640px;margin:0 auto;background:#ffffff;border:1px solid #dbe6f5;border-radius:12px;overflow:hidden">
    <div style="background:#0D3058;color:#ffffff;padding:18px 20px">
      <div style="font-size:18px;font-weight:700">تم استلام طلبك</div>
      <div style="font-size:13px;color:#b9d3f5;margin-top:4px">MMA Zone — Technology &amp; Business Solutions</div>
    </div>
    <div style="padding:18px 20px 4px;font-size:14px;color:#0f172a;line-height:1.7">
      ${request.customerName}، أهلاً بك. وصلنا طلبك وسجّلناه، وهذا تأكيد الاستلام.
    </div>
    <table style="width:100%;border-collapse:collapse;margin-top:8px">
      ${row('رقم الطلب', `<span dir="ltr" style="font-weight:700">${ref}</span>`)}
      ${row('الخدمة', request.serviceName)}
      ${row('الوقت', `${formatWhen(request.createdAt)} (توقيت القاهرة)`)}
    </table>
    <div style="padding:8px 20px 20px;font-size:14px;color:#334155;line-height:1.8">
      هنراجع الطلب ونرد عليك خلال يوم عمل واحد على هذا الإيميل أو على رقم الموبايل اللي كتبته.<br/>
      لو حابب تضيف أي تفاصيل، رد على الإيميل ده وهيوصلنا مباشرة.
      <div style="margin-top:14px;font-size:12px;color:#64748b">MMA Zone — كابيتال مول، خلف المحكمة، التجمع الخامس، القاهرة الجديدة، القاهرة</div>
    </div>
  </div>
</div>`;
}

export async function sendCustomerAck({ request, service }) {
  if (!customerAckReady()) return { attempted: false, sent: false, reason: 'not_configured' };
  if (!request.email) return { attempted: false, sent: false, reason: 'no_customer_email' };
  const ref = formatRef(request.refNo) || request.id;
  const subject = `[MMA Zone] تأكيد استلام طلبك ${ref}`;
  const result = await sendEmail({
    to: request.email,
    subject,
    text: buildCustomerAckText({ request, service }),
    html: buildCustomerAckHtml({ request, service }),
    replyTo: parseList(process.env.MAIL_TO_SOFTWARE)[0],
  });
  if (result.ok) {
    console.log(`[mail] customer ack ${ref} sent to ${request.email} (id ${result.id})`);
    return { attempted: true, sent: true };
  }
  console.error(`[mail] customer ack ${ref} failed: ${result.reason} ${result.message || ''}`);
  return { attempted: true, sent: false, reason: result.reason };
}

export { sendEmail };
