import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { getServiceIcon } from '../../lib/icons';

export function ServiceCard({ service }) {
  const { isRTL, pick, t } = useLanguage();
  const Icon = getServiceIcon(service.icon);
  const isSoftware = service.category === 'SOFTWARE';
  const Arrow = isRTL ? ArrowLeft : ArrowRight;

  return (
    <Link
      to={`/services/${service.slug}`}
      className="aurora-panel aurora-panel-hover group flex h-full flex-col rounded-2xl p-6 focus-ring"
    >
      <div className="mb-5 flex items-center justify-between gap-3">
        <div
          className={`flex h-12 w-12 items-center justify-center rounded-xl border ${
            isSoftware
              ? 'border-[#2563EB]/40 bg-[#2563EB]/15 text-[#60A5FA]'
              : 'border-[#06B6D4]/40 bg-[#06B6D4]/15 text-[#22D3EE]'
          }`}
        >
          <Icon className="h-5 w-5" />
        </div>
        <span
          className={`rounded-full px-2.5 py-1 text-[11px] font-medium ${
            isSoftware
              ? 'bg-[#2563EB]/15 text-[#93C5FD]'
              : 'bg-[#06B6D4]/15 text-[#67E8F9]'
          }`}
        >
          {isSoftware ? t.nav.software : t.nav.accounting}
        </span>
      </div>

      <h3 className="text-lg font-bold text-white transition-colors group-hover:text-[#67E8F9]">
        {pick(service, 'title')}
      </h3>

      <p className="mt-2.5 flex-1 text-sm leading-relaxed text-[#94A3B8]">
        {pick(service, 'summary')}
      </p>

      <div className="mt-6 flex items-center gap-2 text-sm font-semibold text-[#60A5FA] transition-colors group-hover:text-[#22D3EE]">
        <span>{t.common.viewDetails}</span>
        <Arrow className={`h-4 w-4 transition-transform ${isRTL ? 'group-hover:-translate-x-1' : 'group-hover:translate-x-1'}`} />
      </div>
    </Link>
  );
}
