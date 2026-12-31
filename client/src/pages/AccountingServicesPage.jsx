import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Calculator } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useSite } from '../context/SiteContext';
import { SeoHead } from '../components/ui/SeoHead';
import { FadeInSection, StaggerContainer, StaggerItem } from '../components/ui/MotionPrimitives';
import { ServiceCard } from '../components/ui/ServiceCard';

export function AccountingServicesPage() {
  const { isRTL, t } = useLanguage();
  const { services } = useSite();
  const Arrow = isRTL ? ArrowLeft : ArrowRight;
  const accountingServices = services.filter((s) => s.category === 'ACCOUNTING');

  return (
    <>
      <SeoHead title={t.servicesPage.accountingTitle} description={t.servicesPage.accountingSubtitle} />

      <section className="pb-12 pt-14 sm:pt-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <FadeInSection className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#007EFF]/40 bg-[#007EFF]/15 px-3.5 py-1 text-xs font-semibold text-[#8FC3FF]">
              <Calculator className="h-3.5 w-3.5" />
              <span>{t.servicesPage.accountingBadge}</span>
            </span>
            <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
              <span className="aurora-gradient-text">{t.servicesPage.accountingTitle}</span>
            </h1>
            <p className="mt-5 text-base leading-relaxed text-[#AEC8E6] sm:text-lg">
              {t.servicesPage.accountingSubtitle}
            </p>
          </FadeInSection>

          <StaggerContainer className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {accountingServices.map((service) => (
              <StaggerItem key={service.slug}>
                <ServiceCard service={service} />
              </StaggerItem>
            ))}
          </StaggerContainer>

          <FadeInSection className="mt-16">
            <div className="aurora-panel flex flex-col items-start justify-between gap-6 rounded-3xl p-8 sm:flex-row sm:items-center sm:p-10">
              <div>
                <h2 className="text-2xl font-bold text-white">{t.servicesPage.relatedTitle}</h2>
                <p className="mt-2 max-w-xl text-sm text-[#AEC8E6] sm:text-base">{t.servicesPage.relatedDesc}</p>
              </div>
              <Link
                to="/contact?tab=request"
                className="aurora-btn-primary inline-flex shrink-0 items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold focus-ring"
              >
                <span>{t.nav.requestService}</span>
                <Arrow className="h-4 w-4" />
              </Link>
            </div>
          </FadeInSection>
        </div>
      </section>
    </>
  );
}
