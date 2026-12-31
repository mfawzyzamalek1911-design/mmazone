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
              ? 'border-[#53E09E]/40 bg-[#53E09E]/15 text-[#6EE7B7]'
              : 'border-[#53E09E]/40 bg-[#53E09E]/15 text-[#34D399]'
          }`}
        >
          <Icon className="h-5 w-5" />
        </div>
        <span
          className={`rounded-full px-2.5 py-1 text-[11px] font-medium ${
            isSoftware
              ? 'bg-[#53E09E]/15 text-[#B6F5DA]'
              : 'bg-[#53E09E]/15 text-[#8AEBC0]'
          }`}
        >
          {isSoftware ? t.nav.software : t.nav.accounting}
        </span>
      </div>

      <h3 className="text-lg font-bold text-white transition-colors group-hover:text-[#8AEBC0]">
        {pick(service, 'title')}
      </h3>

      <p className="mt-2.5 flex-1 text-sm leading-relaxed text-[#A6C6BC]">
        {pick(service, 'summary')}
      </p>

      <div className="mt-6 flex items-center gap-2 text-sm font-semibold text-[#6EE7B7] transition-colors group-hover:text-[#34D399]">
        <span>{t.common.viewDetails}</span>
        <Arrow className={`h-4 w-4 transition-transform ${isRTL ? 'group-hover:-translate-x-1' : 'group-hover:translate-x-1'}`} />
      </div>
    </Link>
  );
}
