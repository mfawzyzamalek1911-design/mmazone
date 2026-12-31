import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Compass, Eye, ShieldCheck, Target } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useSite } from '../context/SiteContext';
import { SeoHead } from '../components/ui/SeoHead';
import { FadeInSection, SectionHeader, StaggerContainer, StaggerItem } from '../components/ui/MotionPrimitives';

export function AboutPage() {
  const { lang, isRTL, t } = useLanguage();
  const { getContent } = useSite();
  const Arrow = isRTL ? ArrowLeft : ArrowRight;

  const story = getContent('about.story', lang, t.aboutPage.disciplinesDesc);
  const mission = getContent(
    'about.mission',
    lang,
    lang === 'ar'
      ? 'تمكين الشركات بأنظمة رقمية موثوقة وحوكمة مالية واضحة، لسد الفجوة بين التقنية التشغيلية والدقة المحاسبية.'
      : 'To empower businesses with dependable digital systems and clear financial governance—eliminating the gap between operational technology and accounting accuracy.'
  );
  const vision = getContent(
    'about.vision',
    lang,
    lang === 'ar'
      ? 'أن نكون الشريك الموثوق طويل الأمد للمؤسسات الباحثة عن تكامل حقيقي بين هندسة البرمجيات والخدمات المالية الاحترافية.'
      : 'To be a trusted long-term partner for organizations seeking cohesive software engineering and structured business financial services.'
  );

  return (
    <>
      <SeoHead title={t.aboutPage.badge} description={story} />

      <section className="pb-16 pt-14 sm:pt-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <FadeInSection className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#007EFF]/30 bg-[#007EFF]/10 px-3.5 py-1 text-xs font-semibold text-[#8FC3FF]">
              <Compass className="h-3.5 w-3.5" />
              <span>{t.aboutPage.badge}</span>
            </span>
            <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
              <span className="aurora-gradient-text">{t.aboutPage.title}</span>
            </h1>
            <p className="mt-6 text-base leading-relaxed text-[#DCE9F8] sm:text-lg">{story}</p>
          </FadeInSection>

          <div className="mt-14 grid gap-6 lg:grid-cols-2">
            <FadeInSection>
              <div className="aurora-panel h-full rounded-3xl p-8 sm:p-10">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#007EFF]/40 bg-[#007EFF]/15 text-[#5EA9FF]">
                  <Target className="h-6 w-6" />
                </div>
                <h2 className="mt-5 text-2xl font-bold text-white">{t.aboutPage.missionTitle}</h2>
                <p className="mt-3 text-base leading-relaxed text-[#AEC8E6]">{mission}</p>
              </div>
            </FadeInSection>

            <FadeInSection delay={0.1}>
              <div className="aurora-panel h-full rounded-3xl p-8 sm:p-10">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#007EFF]/40 bg-[#007EFF]/15 text-[#4A97FF]">
                  <Eye className="h-6 w-6" />
                </div>
                <h2 className="mt-5 text-2xl font-bold text-white">{t.aboutPage.visionTitle}</h2>
                <p className="mt-3 text-base leading-relaxed text-[#AEC8E6]">{vision}</p>
              </div>
            </FadeInSection>
          </div>

          <div className="mt-20">
            <SectionHeader title={t.aboutPage.valuesTitle} />
            <StaggerContainer className="mt-12 grid gap-6 md:grid-cols-2">
              {t.aboutPage.values.map((val) => (
                <StaggerItem key={val.title}>
                  <div className="aurora-panel aurora-panel-hover flex h-full items-start gap-4 rounded-2xl p-7">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#007EFF]/30 bg-[#007EFF]/10 text-[#8FC3FF]">
                      <ShieldCheck className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-white">{val.title}</h3>
                      <p className="mt-2 text-sm leading-relaxed text-[#AEC8E6]">{val.desc}</p>
                    </div>
                  </div>
                </StaggerItem>
              ))}
            </StaggerContainer>
          </div>

          <FadeInSection className="mt-20">
            <div className="aurora-panel flex flex-col items-start justify-between gap-6 rounded-3xl p-8 sm:flex-row sm:items-center sm:p-10">
              <div className="max-w-2xl">
                <h2 className="text-2xl font-bold text-white">{t.aboutPage.disciplinesTitle}</h2>
                <p className="mt-2 text-sm leading-relaxed text-[#AEC8E6] sm:text-base">
                  {t.aboutPage.disciplinesDesc}
                </p>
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
