import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Calculator,
  CheckCircle2,
  Code2,
  FolderKanban,
  Layers,
  MessageSquareQuote,
  ShieldCheck,
  Sparkles,
  Star,
} from 'lucide-react';
import { apiRequest } from '../api/client';
import { useLanguage } from '../context/LanguageContext';
import { useSite } from '../context/SiteContext';
import { SeoHead } from '../components/ui/SeoHead';
import {
  FadeInSection,
  SectionHeader,
  StaggerContainer,
  StaggerItem,
  springEase,
} from '../components/ui/MotionPrimitives';
import { ServiceCard } from '../components/ui/ServiceCard';
import { ProjectCard } from '../components/ui/ProjectCard';
import { EmptyState } from '../components/ui/EmptyState';

export function HomePage() {
  const { lang, isRTL, t, pick } = useLanguage();
  const { settings, services, stats, getContent } = useSite();
  const [activeTab, setActiveTab] = useState('SOFTWARE');
  const [featuredProjects, setFeaturedProjects] = useState([]);
  const [testimonials, setTestimonials] = useState([]);
  const [loadingDynamic, setLoadingDynamic] = useState(true);

  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const prismY = useTransform(scrollYProgress, [0, 1], [0, 64]);
  const prismOpacity = useTransform(scrollYProgress, [0, 0.85], [1, 0.35]);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const [projRes, testRes] = await Promise.all([
          apiRequest('/api/public/projects?featured=true'),
          apiRequest('/api/public/testimonials'),
        ]);
        if (!active) return;
        setFeaturedProjects((projRes?.projects || []).slice(0, 3));
        setTestimonials(testRes?.testimonials || []);
      } catch {
        // Keep honest empty state when DB/API is offline
        if (active) {
          setFeaturedProjects([]);
          setTestimonials([]);
        }
      } finally {
        if (active) setLoadingDynamic(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const Arrow = isRTL ? ArrowLeft : ArrowRight;
  const softwareServices = services.filter((s) => s.category === 'SOFTWARE');
  const accountingServices = services.filter((s) => s.category === 'ACCOUNTING');
  const displayedServices = activeTab === 'SOFTWARE' ? softwareServices : accountingServices;

  const heroBadge = getContent('hero.badge', lang, t.home.heroBadge);
  const heroTitle = getContent('hero.title', lang, t.home.heroTitle);
  const heroSubtitle = getContent('hero.subtitle', lang, t.home.heroSubtitle);
  const ctaTitle = getContent('cta.title', lang, t.home.ctaTitle);
  const ctaSubtitle = getContent('cta.subtitle', lang, t.home.ctaSubtitle);

  // Build statistics strictly from real DB counts or admin-configured verified values
  const statItems = [
    { value: String(stats.softwareServices), label: t.home.statSoftwareLabel, accent: 'from-[#5EA9FF] to-[#007EFF]' },
    { value: String(stats.accountingServices), label: t.home.statAccountingLabel, accent: 'from-[#8FC3FF] to-[#007EFF]' },
    { value: String(stats.publishedProjects), label: t.home.statProjectsLabel, accent: 'from-[#B3D6FF] to-[#007EFF]' },
    {
      value: settings?.yearsExperience || String(stats.totalServices),
      label: settings?.yearsExperience ? t.home.statYearsLabel : t.home.statTotalLabel,
      accent: 'from-[#FFFFFF] to-[#B3D6FF]',
    },
  ];
  if (settings?.clientsServed) {
    statItems.push({ value: settings.clientsServed, label: t.home.statClientsLabel, accent: 'from-[#8FC3FF] to-[#007EFF]' });
  }
  if (settings?.projectsDelivered) {
    statItems.push({ value: settings.projectsDelivered, label: t.home.statDeliveredLabel, accent: 'from-[#5EA9FF] to-[#007EFF]' });
  }
  if (settings?.responseTimeTarget) {
    statItems.push({ value: settings.responseTimeTarget, label: t.home.statResponseLabel, accent: 'from-[#FFFFFF] to-[#8FC3FF]' });
  }

  return (
    <>
      <SeoHead />

      {/* 1. HERO SECTION */}
      <section ref={heroRef} className="relative overflow-hidden pb-20 pt-14 sm:pb-28 sm:pt-20 lg:pt-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-14 lg:grid-cols-12 lg:gap-10">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.72, ease: springEase }}
              className="lg:col-span-7"
            >
              <span className="inline-flex items-center gap-2 rounded-full border border-[#007EFF]/30 bg-[#007EFF]/10 px-4 py-1.5 text-xs font-semibold text-[#8FC3FF] backdrop-blur-md">
                <Sparkles className="h-3.5 w-3.5" />
                <span>{heroBadge}</span>
              </span>

              <h1 className="mt-6 text-4xl font-extrabold leading-[1.12] tracking-tight text-white sm:text-5xl lg:text-[3.75rem]">
                <span className="aurora-gradient-text">{heroTitle}</span>
              </h1>

              <p className="mt-6 max-w-2xl text-base leading-relaxed text-[#AEC8E6] sm:text-lg lg:text-[1.15rem]">
                {heroSubtitle}
              </p>

              <div className="mt-9 flex flex-col gap-3.5 sm:flex-row sm:items-center">
                <Link
                  to="/contact?tab=request"
                  className="aurora-btn-primary inline-flex items-center justify-center gap-2 rounded-xl px-7 py-3.5 text-sm font-semibold focus-ring sm:text-base"
                >
                  <span>{t.home.heroPrimaryCta}</span>
                  <Arrow className="h-4 w-4" />
                </Link>
                <Link
                  to="/software-solutions"
                  className="aurora-btn-secondary inline-flex items-center justify-center gap-2 rounded-xl px-7 py-3.5 text-sm font-semibold focus-ring sm:text-base"
                >
                  <span>{t.home.heroSecondaryCta}</span>
                </Link>
              </div>
            </motion.div>

            {/* Signature differentiator: Dual-spectrum aurora glass monolith */}
            <motion.div
              style={{ y: prismY, opacity: prismOpacity }}
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.85, delay: 0.12, ease: springEase }}
              className="relative lg:col-span-5"
            >
              <div className="relative mx-auto max-w-md lg:max-w-none">
                <div className="pointer-events-none absolute -inset-4 rounded-[2rem] bg-gradient-to-tr from-[#007EFF]/30 via-transparent to-[#007EFF]/30 blur-2xl" />

                <div className="aurora-panel relative overflow-hidden rounded-3xl p-6 sm:p-7">
                  <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#007EFF]/70 to-transparent" />

                  <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-5">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-[#8FC3FF]">
                        {settings?.companyName || 'MMA Zone'}
                      </p>
                      <p className="mt-1 text-base font-bold text-white">
                        {lang === 'ar' ? settings?.taglineAr : settings?.taglineEn}
                      </p>
                    </div>
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-[#007EFF] to-[#007EFF] text-[#04182F] shadow-glow">
                      <Layers className="h-5 w-5" />
                    </div>
                  </div>

                  <div className="mt-5 space-y-3.5">
                    <Link
                      to="/software-solutions"
                      className="group flex items-center gap-4 rounded-2xl border border-[#007EFF]/25 bg-[#007EFF]/[0.08] p-4 transition-all hover:border-[#007EFF]/60 hover:bg-[#007EFF]/[0.14]"
                    >
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#007EFF]/25 text-[#B3D6FF]">
                        <Code2 className="h-5 w-5" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <h3 className="text-sm font-bold text-white">{t.home.softwareCardTitle}</h3>
                        <p className="mt-0.5 text-xs text-[#AEC8E6] tabular-nums">
                          {softwareServices.length} {t.home.statSoftwareLabel}
                        </p>
                      </div>
                      <Arrow className="h-4 w-4 shrink-0 text-[#5EA9FF] transition-transform group-hover:translate-x-0.5" />
                    </Link>

                    <Link
                      to="/accounting-services"
                      className="group flex items-center gap-4 rounded-2xl border border-[#007EFF]/25 bg-[#007EFF]/[0.08] p-4 transition-all hover:border-[#007EFF]/60 hover:bg-[#007EFF]/[0.14]"
                    >
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#007EFF]/25 text-[#8FC3FF]">
                        <Calculator className="h-5 w-5" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <h3 className="text-sm font-bold text-white">{t.home.accountingCardTitle}</h3>
                        <p className="mt-0.5 text-xs text-[#AEC8E6] tabular-nums">
                          {accountingServices.length} {t.home.statAccountingLabel}
                        </p>
                      </div>
                      <Arrow className="h-4 w-4 shrink-0 text-[#4A97FF] transition-transform group-hover:translate-x-0.5" />
                    </Link>
                  </div>

                  <div className="mt-5 grid grid-cols-2 gap-3 border-t border-white/10 pt-5">
                    <div className="rounded-xl bg-[#0D3058]/60 px-4 py-3">
                      <p className="text-xl font-bold text-white tabular-nums">{stats.totalServices}</p>
                      <p className="mt-0.5 text-xs text-[#AEC8E6]">{t.home.statTotalLabel}</p>
                    </div>
                    <div className="rounded-xl bg-[#0D3058]/60 px-4 py-3">
                      <p className="text-xl font-bold text-white">RTL / LTR</p>
                      <p className="mt-0.5 text-xs text-[#AEC8E6]">
                        {lang === 'ar' ? 'عربي وإنجليزي' : 'Bilingual Ready'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 2. FEATURED PILLAR CARDS */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader title={t.home.pillarTitle} subtitle={t.home.pillarSubtitle} />

          <div className="mt-12 grid gap-6 lg:grid-cols-2">
            <FadeInSection>
              <Link
                to="/software-solutions"
                className="aurora-panel aurora-panel-hover group relative flex h-full flex-col overflow-hidden rounded-3xl p-8 sm:p-10 focus-ring"
              >
                <div className="pointer-events-none absolute -end-20 -top-20 h-56 w-56 rounded-full bg-[#007EFF]/25 blur-[70px] transition-opacity group-hover:opacity-100" />
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#007EFF]/40 bg-[#007EFF]/15 text-[#5EA9FF]">
                  <Code2 className="h-7 w-7" />
                </div>
                <h3 className="mt-6 text-2xl font-bold text-white">{t.home.softwareCardTitle}</h3>
                <p className="mt-3 text-base leading-relaxed text-[#AEC8E6]">{t.home.softwareCardDesc}</p>

                <ul className="mt-6 grid gap-2.5 sm:grid-cols-2">
                  {softwareServices.slice(0, 6).map((s) => (
                    <li key={s.slug} className="flex items-center gap-2 text-sm text-[#DCE9F8]">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-[#5EA9FF]" />
                      <span className="truncate">{pick(s, 'title')}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-[#5EA9FF] group-hover:text-[#B3D6FF]">
                  <span>{t.home.softwareCardCta}</span>
                  <Arrow className={`h-4 w-4 transition-transform ${isRTL ? 'group-hover:-translate-x-1' : 'group-hover:translate-x-1'}`} />
                </div>
              </Link>
            </FadeInSection>

            <FadeInSection delay={0.1}>
              <Link
                to="/accounting-services"
                className="aurora-panel aurora-panel-hover group relative flex h-full flex-col overflow-hidden rounded-3xl p-8 sm:p-10 focus-ring"
              >
                <div className="pointer-events-none absolute -end-20 -top-20 h-56 w-56 rounded-full bg-[#007EFF]/25 blur-[70px] transition-opacity group-hover:opacity-100" />
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#007EFF]/40 bg-[#007EFF]/15 text-[#4A97FF]">
                  <Calculator className="h-7 w-7" />
                </div>
                <h3 className="mt-6 text-2xl font-bold text-white">{t.home.accountingCardTitle}</h3>
                <p className="mt-3 text-base leading-relaxed text-[#AEC8E6]">{t.home.accountingCardDesc}</p>

                <ul className="mt-6 grid gap-2.5 sm:grid-cols-2">
                  {accountingServices.map((s) => (
                    <li key={s.slug} className="flex items-center gap-2 text-sm text-[#DCE9F8]">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-[#4A97FF]" />
                      <span className="truncate">{pick(s, 'title')}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-[#4A97FF] group-hover:text-[#8FC3FF]">
                  <span>{t.home.accountingCardCta}</span>
                  <Arrow className={`h-4 w-4 transition-transform ${isRTL ? 'group-hover:-translate-x-1' : 'group-hover:translate-x-1'}`} />
                </div>
              </Link>
            </FadeInSection>
          </div>
        </div>
      </section>

      {/* 3. SERVICES OVERVIEW WITH INTERACTIVE SWITCHER */}
      <section className="py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader title={t.home.servicesOverviewTitle} subtitle={t.home.servicesOverviewSubtitle} />

          <div className="mt-10 flex justify-center">
            <div className="inline-flex rounded-2xl border border-white/10 bg-[#123C6B]/80 p-1.5 backdrop-blur-md">
              {[
                { id: 'SOFTWARE', label: t.nav.software },
                { id: 'ACCOUNTING', label: t.nav.accounting },
              ].map((tab) => {
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`relative rounded-xl px-5 py-2.5 text-sm font-semibold transition-colors focus-ring ${
                      active ? 'text-[#04182F]' : 'text-[#AEC8E6] hover:text-white'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="serviceTabPill"
                        transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                        className="absolute inset-0 rounded-xl bg-gradient-to-r from-[#007EFF] to-[#007EFF] shadow-glow"
                      />
                    )}
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <StaggerContainer key={activeTab} className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {displayedServices.map((service) => (
              <StaggerItem key={service.slug}>
                <ServiceCard service={service} />
              </StaggerItem>
            ))}
          </StaggerContainer>
        </div>
      </section>

      {/* 4. COMPANY STATISTICS (REAL LIVE / ADMIN-CONFIGURED ONLY) */}
      <section className="py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="aurora-panel relative overflow-hidden rounded-3xl px-6 py-12 sm:px-10">
            <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#007EFF]/60 to-transparent" />
            <SectionHeader title={t.home.statsTitle} subtitle={t.home.statsSubtitle} />

            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {statItems.slice(0, 4).map((item, idx) => (
                <FadeInSection key={item.label} delay={idx * 0.06}>
                  <div className="rounded-2xl border border-white/10 bg-[#0D3058]/55 p-6 text-center">
                    <p
                      className={`bg-gradient-to-r ${item.accent} bg-clip-text text-4xl font-extrabold text-transparent tabular-nums sm:text-5xl`}
                    >
                      {item.value}
                    </p>
                    <p className="mt-2 text-sm font-medium text-[#AEC8E6]">{item.label}</p>
                  </div>
                </FadeInSection>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 5. FEATURED PROJECTS PORTFOLIO */}
      <section className="py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
            <SectionHeader align="start" title={t.home.portfolioTitle} subtitle={t.home.portfolioSubtitle} />
            <Link
              to="/projects"
              className="aurora-btn-secondary inline-flex shrink-0 items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold focus-ring"
            >
              <span>{t.common.viewAll}</span>
              <Arrow className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10">
            {loadingDynamic ? (
              <div className="grid gap-6 md:grid-cols-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="aurora-panel h-80 animate-pulse rounded-2xl" />
                ))}
              </div>
            ) : featuredProjects.length > 0 ? (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {featuredProjects.map((project) => (
                  <ProjectCard key={project.id} project={project} />
                ))}
              </div>
            ) : (
              <EmptyState
                icon={FolderKanban}
                title={t.home.portfolioEmptyTitle}
                description={t.home.portfolioEmptyDesc}
                actionLabel={t.home.portfolioEmptyCta}
                actionTo="/contact?tab=request"
              />
            )}
          </div>
        </div>
      </section>

      {/* 6. WHY CHOOSE MMA Zone */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader title={t.home.whyTitle} subtitle={t.home.whySubtitle} />

          <StaggerContainer className="mt-12 grid gap-6 md:grid-cols-2">
            {t.home.whyItems.map((item) => (
              <StaggerItem key={item.title}>
                <div className="aurora-panel aurora-panel-hover flex h-full items-start gap-5 rounded-2xl p-7">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#007EFF]/30 bg-gradient-to-br from-[#007EFF]/20 to-[#007EFF]/20 text-[#8FC3FF]">
                    <ShieldCheck className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-white">{item.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#AEC8E6]">{item.desc}</p>
                  </div>
                </div>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </div>
      </section>

      {/* 7. HOW WE WORK */}
      <section className="py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader title={t.home.processTitle} subtitle={t.home.processSubtitle} />

          <StaggerContainer className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {t.home.processSteps.map((step) => (
              <StaggerItem key={step.step}>
                <div className="aurora-panel relative flex h-full flex-col rounded-2xl p-6">
                  <span className="aurora-gradient-text font-display text-4xl font-extrabold tabular-nums">
                    {step.step}
                  </span>
                  <h3 className="mt-5 text-lg font-bold text-white">{step.title}</h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#AEC8E6]">{step.desc}</p>
                </div>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </div>
      </section>

      {/* 8. CUSTOMER TESTIMONIALS (STRICTLY REAL VERIFIED ONLY) */}
      <section className="py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader title={t.home.testimonialsTitle} subtitle={t.home.testimonialsSubtitle} />

          <div className="mt-10">
            {testimonials.length > 0 ? (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {testimonials.map((item) => (
                  <article key={item.id} className="aurora-panel flex h-full flex-col rounded-2xl p-7">
                    <div className="mb-4 flex items-center gap-1 text-[#4A97FF]" aria-label={`${item.rating} out of 5`}>
                      {Array.from({ length: Math.min(5, Math.max(1, item.rating || 5)) }).map((_, idx) => (
                        <Star key={idx} className="h-4 w-4 fill-current" />
                      ))}
                    </div>
                    <blockquote className="flex-1 text-sm leading-relaxed text-[#EAF2FC]">
                      “{pick(item, 'quote')}”
                    </blockquote>
                    <div className="mt-6 border-t border-white/10 pt-4">
                      <p className="text-sm font-bold text-white">{pick(item, 'authorName')}</p>
                      {(pick(item, 'role') || pick(item, 'company')) && (
                        <p className="mt-0.5 text-xs text-[#AEC8E6]">
                          {[pick(item, 'role'), pick(item, 'company')].filter(Boolean).join(' · ')}
                        </p>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <EmptyState
                icon={MessageSquareQuote}
                title={t.home.testimonialsEmptyTitle}
                description={t.home.testimonialsEmptyDesc}
              />
            )}
          </div>
        </div>
      </section>

      {/* 9. CONTACT CTA */}
      <section className="pt-12 sm:pt-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <FadeInSection>
            <div className="relative overflow-hidden rounded-3xl border border-[#007EFF]/30 bg-gradient-to-br from-[#007EFF]/25 via-[#123C6B]/95 to-[#007EFF]/20 px-6 py-14 text-center shadow-aurora sm:px-12 sm:py-20">
              <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#8FC3FF]/80 to-transparent" />
              <h2 className="mx-auto max-w-3xl text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl">
                {ctaTitle}
              </h2>
              <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-[#DCE9F8] sm:text-lg">
                {ctaSubtitle}
              </p>
              <div className="mt-9 flex flex-col justify-center gap-3.5 sm:flex-row">
                <Link
                  to="/contact?tab=request"
                  className="aurora-btn-primary inline-flex items-center justify-center gap-2 rounded-xl px-8 py-3.5 text-sm font-semibold focus-ring sm:text-base"
                >
                  <span>{t.home.ctaPrimary}</span>
                  <Arrow className="h-4 w-4" />
                </Link>
                <Link
                  to="/contact?tab=message"
                  className="aurora-btn-secondary inline-flex items-center justify-center rounded-xl px-8 py-3.5 text-sm font-semibold focus-ring sm:text-base"
                >
                  {t.home.ctaSecondary}
                </Link>
              </div>
            </div>
          </FadeInSection>
        </div>
      </section>
    </>
  );
}
