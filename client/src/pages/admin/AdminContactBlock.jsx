import { useState } from 'react';
import { Copy, Mail, Phone } from 'lucide-react';
import { WhatsAppIcon } from '../../components/ui/WhatsAppIcon';

// Contact actions for one record. Every action renders only when the record
// actually carries the field it needs, so there are no dead links.
// The reply is a compose action: it opens the owner's own mail client with the
// message ready to send. The site does not send it, and the label says so.
export function AdminContactBlock({ phone, email, subject, quote, labels }) {
  const [copied, setCopied] = useState(false);
  const digits = String(phone || '').replace(/[^0-9]/g, '');
  const intl = digits.startsWith('0') ? `20${digits.slice(1)}` : digits;
  const hasPhone = digits.length > 0;
  const hasEmail = Boolean(email && String(email).trim());

  const mailto = hasEmail
    ? `mailto:${email}?subject=${encodeURIComponent(subject || '')}&body=${encodeURIComponent(quote || '')}`
    : null;

  async function copyNumber() {
    try {
      await navigator.clipboard.writeText(`+${intl}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  if (!hasPhone && !hasEmail) return null;

  return (
    <div className="rounded-xl border border-white/10 bg-[#041A1B]/60 p-3">
      <p className="text-xs font-medium text-[#D6EDE5]">{labels.heading}</p>
      <div className="mt-2.5 flex flex-wrap items-center gap-2">
        {hasPhone && (
          <a
            href={`tel:+${intl}`}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 px-3 py-1.5 text-xs font-semibold text-[#D6EDE5] transition-colors hover:border-[#53E09E]/50 hover:text-white"
          >
            <Phone className="h-3.5 w-3.5" /> {labels.call}
          </a>
        )}
        {hasPhone && (
          <a
            href={`https://wa.me/${intl}`}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`WhatsApp +${intl}`}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 px-3 py-1.5 text-xs font-semibold text-[#D6EDE5] transition-colors hover:border-[#22C55E]/50 hover:text-white"
          >
            <WhatsAppIcon className="h-3.5 w-3.5 text-[#22C55E]" /> {labels.whatsapp}
          </a>
        )}
        {hasPhone && (
          <button
            type="button"
            onClick={copyNumber}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 px-3 py-1.5 text-xs font-semibold text-[#D6EDE5] transition-colors hover:border-[#53E09E]/50 hover:text-white"
          >
            <Copy className="h-3.5 w-3.5" /> {copied ? labels.copied : labels.copy}
          </button>
        )}
        {mailto && (
          <a
            href={mailto}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#53E09E]/40 bg-[#53E09E]/15 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#53E09E]/25"
          >
            <Mail className="h-3.5 w-3.5" /> {labels.reply}
          </a>
        )}
      </div>
      {mailto && <p className="mt-2 text-[11px] leading-relaxed text-[#7FA39A]">{labels.replyHint}</p>}
    </div>
  );
}
