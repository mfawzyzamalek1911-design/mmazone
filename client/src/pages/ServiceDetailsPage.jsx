import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2, FileText } from 'lucide-react';
import { apiRequest } from '../api/client';
import { useLanguage } from '../context/LanguageContext';
import { useSite } from '../context/SiteContext';
import { getServiceIcon } from '../lib/icons';
import { SeoHead } from '../components/ui/SeoHead';
import { FadeInSection } from '../components/ui/MotionPrimitives';
import { EmptyState } from '../components/ui/EmptyState';

export function ServiceDetailsPage() {
  const { slug } = useParams();
  const { lang, isRTL, pick, t } = useLanguage();
  const { services } = useSite();
  const [service, setService] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      let resolved = null;
      try {
        const res = await apiRequest(`/api/public/services/${slug}`);
        if (res?.service?.slug) resolved = res.service;
      } catch {
        // API unreachable — resolved stays null and the catalog below is used.
      }
      if (!resolved) {
        // The local catalog is the source of truth when the API has nothing usable.
        resolved = services.find((s) => s.slug === slug) || null;
      }
      if (active) {
        setService(resolved);
        setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [slug, services]);

  const BackArrow = isRTL ? ArrowRight : ArrowLeft;
  const ForwardArrow = isRTL ? ArrowLeft : ArrowRight;

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="aurora-panel h-80 animate-pulse rounded-3xl" />
      </div>
    );
  }

  if (!service) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-24 sm:px-6 lg:px-8">
        <EmptyState
          icon={FileText}
          title={t.servicesPage.notFoundTitle}
          description={t.servicesPage.notFoundDesc}
          actionLabel={t.common.backToServices}
          actionTo="/software-solutions"
        />
      </div>
    );
  }

  const Icon = getServiceIcon(service.icon);
  const isSoftware = service.category === 'SOFTWARE';
  const backPath = isSoftware ? '/software-solutions' : '/accounting-services';
  const features = (lang === 'ar' ? service.featuresAr : service.featuresEn) || [];
  const deliverables = (lang === 'ar' ? service.deliverablesAr : service.deliverablesEn) || [];
  const related = services.filter((s) => s.category === service.category && s.slug !== service.slug).slice(0, 3);

  return (
    <>
      <SeoHead title={pick(service, 'title')} description={pick(service, 'summary')} />

      <section className="pb-16 pt-12 sm:pt-16">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <Link
            to={backPath}
            className="inline-flex items-center gap-2 text-sm font-medium text-[#A6C6BC] transition-colors hover:text-white"
          >
            <BackArrow className="h-4 w-4" />
            <span>{t.common.backToServices}</span>
          </Link>

          <FadeInSection className="mt-8">
            <div className="aurora-panel relative overflow-hidden rounded-3xl p-8 sm:p-12">
              <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#53E09E]/70 to-transparent" />

              <div className="flex flex-wrap items-center gap-4">
                <div
                  className={`flex h-14 w-14 items-center justify-center rounded-2xl border ${
                    isSoftware
                      ? 'border-[#53E09E]/40 bg-[#53E09E]/15 text-[#6EE7B7]'
                      : 'border-[#53E09E]/40 bg-[#53E09E]/15 text-[#34D399]'
                  }`}
                >
                  <Icon className="h-7 w-7" />
                </div>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    isSoftware ? 'bg-[#53E09E]/20 text-[#B6F5DA]' : 'bg-[#53E09E]/20 text-[#8AEBC0]'
                  }`}
                >
                  {isSoftware ? t.nav.software : t.nav.accounting}
                </span>
              </div>

              <h1 className="mt-6 text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl">
                {pick(service, 'title')}
              </h1>
              <p className="mt-4 text-lg leading-relaxed text-[#D6EDE5]">{pick(service, 'summary')}</p>
              <div className="mt-6 border-t border-white/10 pt-6 text-base leading-relaxed text-[#A6C6BC]">
                {pick(service, 'description')}
              </div>

              <div className="mt-10 grid gap-8 md:grid-cols-2">
                {features.length > 0 && (
                  <div className="rounded-2xl border border-white/10 bg-[#041A1B]/55 p-6">
                    <h2 className="text-lg font-bold text-white">{t.servicesPage.featuresTitle}</h2>
                    <ul className="mt-4 space-y-3">
                      {features.map((item) => (
                        <li key={item} className="flex items-start gap-2.5 text-sm text-[#D6EDE5]">
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#53E09E]" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {deliverables.length > 0 && (
                  <div className="rounded-2xl border border-white/10 bg-[#041A1B]/55 p-6">
                    <h2 className="text-lg font-bold text-white">{t.servicesPage.deliverablesTitle}</h2>
                    <ul className="mt-4 space-y-3">
                      {deliverables.map((item) => (
                        <li key={item} className="flex items-start gap-2.5 text-sm text-[#D6EDE5]">
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#6EE7B7]" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              <div className="mt-10 flex flex-col gap-3 sm:flex-row">
                <Link
                  to={`/contact?tab=request&service=${encodeURIComponent(service.slug)}`}
                  className="aurora-btn-primary inline-flex items-center justify-center gap-2 rounded-xl px-7 py-3.5 text-sm font-semibold focus-ring"
                >
                  <span>{t.common.requestThisService}</span>
                  <ForwardArrow className="h-4 w-4" />
                </Link>
                <Link
                  to="/contact?tab=message"
                  className="aurora-btn-secondary inline-flex items-center justify-center rounded-xl px-7 py-3.5 text-sm font-semibold focus-ring"
                >
                  {t.nav.contact}
                </Link>
              </div>
            </div>
          </FadeInSection>

          {related.length > 0 && (
            <div className="mt-14">
              <h2 className="text-xl font-bold text-white">{t.home.servicesOverviewTitle}</h2>
              <div className="mt-6 grid gap-5 sm:grid-cols-3">
                {related.map((item) => (
                  <Link
                    key={item.slug}
                    to={`/services/${item.slug}`}
                    className="aurora-panel aurora-panel-hover rounded-2xl p-5"
                  >
                    <h3 className="text-base font-bold text-white">{pick(item, 'title')}</h3>
                    <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-[#A6C6BC]">
                      {pick(item, 'summary')}
                    </p>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
