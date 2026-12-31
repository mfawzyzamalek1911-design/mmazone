import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Calendar, ExternalLink, FolderKanban } from 'lucide-react';
import { apiRequest } from '../api/client';
import { useLanguage } from '../context/LanguageContext';
import { SeoHead } from '../components/ui/SeoHead';
import { FadeInSection } from '../components/ui/MotionPrimitives';
import { EmptyState } from '../components/ui/EmptyState';

export function ProjectDetailsPage() {
  const { slug } = useParams();
  const { lang, isRTL, pick, t } = useLanguage();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const res = await apiRequest(`/api/public/projects/${slug}`);
        if (active) setProject(res?.project || null);
      } catch {
        if (active) setProject(null);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [slug]);

  const BackArrow = isRTL ? ArrowRight : ArrowLeft;

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="aurora-panel h-96 animate-pulse rounded-3xl" />
      </div>
    );
  }

  if (!project) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-24 sm:px-6 lg:px-8">
        <EmptyState
          icon={FolderKanban}
          title={t.projectsPage.notFoundTitle}
          description={t.projectsPage.notFoundDesc}
          actionLabel={t.common.backToProjects}
          actionTo="/projects"
        />
      </div>
    );
  }

  const formattedDate = project.completedAt
    ? new Date(project.completedAt).toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-US', {
        year: 'numeric',
        month: 'long',
      })
    : null;

  return (
    <>
      <SeoHead title={pick(project, 'title')} description={pick(project, 'summary')} />

      <section className="pb-16 pt-12 sm:pt-16">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <Link
            to="/projects"
            className="inline-flex items-center gap-2 text-sm font-medium text-[#A6C6BC] transition-colors hover:text-white"
          >
            <BackArrow className="h-4 w-4" />
            <span>{t.common.backToProjects}</span>
          </Link>

          <FadeInSection className="mt-8">
            <article className="aurora-panel overflow-hidden rounded-3xl">
              <div className="relative aspect-[16/8] w-full bg-[#062020]">
                {project.imageUrl ? (
                  <img
                    src={project.imageUrl}
                    alt={pick(project, 'title')}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#53E09E]/25 via-[#082A26] to-[#53E09E]/20">
                    <FolderKanban className="h-16 w-16 text-[#6EE7B7]/70" />
                  </div>
                )}
              </div>

              <div className="p-8 sm:p-12">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="rounded-full border border-[#53E09E]/30 bg-[#53E09E]/15 px-3 py-1 text-xs font-semibold text-[#8AEBC0]">
                    {pick(project, 'categoryLabel')}
                  </span>
                  {formattedDate && (
                    <span className="inline-flex items-center gap-1.5 text-xs text-[#A6C6BC]">
                      <Calendar className="h-3.5 w-3.5" />
                      {formattedDate}
                    </span>
                  )}
                </div>

                <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl">
                  {pick(project, 'title')}
                </h1>
                <p className="mt-4 text-lg leading-relaxed text-[#D6EDE5]">{pick(project, 'summary')}</p>

                <div className="mt-8 border-t border-white/10 pt-8">
                  <h2 className="text-xl font-bold text-white">{t.projectsPage.detailsTitle}</h2>
                  <p className="mt-3 whitespace-pre-line text-base leading-relaxed text-[#A6C6BC]">
                    {pick(project, 'details')}
                  </p>
                </div>

                {Array.isArray(project.technologies) && project.technologies.length > 0 && (
                  <div className="mt-8 border-t border-white/10 pt-8">
                    <h2 className="text-lg font-bold text-white">{t.projectsPage.technologiesTitle}</h2>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {project.technologies.map((tech) => (
                        <span
                          key={tech}
                          className="rounded-lg border border-white/15 bg-white/[0.05] px-3 py-1.5 text-xs font-semibold text-[#EAF7F2]"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <div className="mt-10 flex flex-col gap-3 sm:flex-row">
                  {project.demoUrl && (
                    <a
                      href={project.demoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="aurora-btn-primary inline-flex items-center justify-center gap-2 rounded-xl px-7 py-3.5 text-sm font-semibold focus-ring"
                    >
                      <span>{t.projectsPage.visitDemo}</span>
                      <ExternalLink className="h-4 w-4" />
                    </a>
                  )}
                  <Link
                    to="/contact?tab=request"
                    className="aurora-btn-secondary inline-flex items-center justify-center rounded-xl px-7 py-3.5 text-sm font-semibold focus-ring"
                  >
                    {t.nav.requestService}
                  </Link>
                </div>
              </div>
            </article>
          </FadeInSection>
        </div>
      </section>
    </>
  );
}
