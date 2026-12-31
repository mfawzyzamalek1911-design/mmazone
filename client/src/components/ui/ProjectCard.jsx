import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ExternalLink, FolderKanban } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

export function ProjectCard({ project }) {
  const { isRTL, pick, t } = useLanguage();
  const Arrow = isRTL ? ArrowLeft : ArrowRight;

  return (
    <article className="aurora-panel aurora-panel-hover group flex h-full flex-col overflow-hidden rounded-2xl">
      <Link to={`/projects/${project.slug}`} className="relative block aspect-[16/10] overflow-hidden bg-[#081020] focus-ring">
        {project.imageUrl ? (
          <img
            src={project.imageUrl}
            alt={pick(project, 'title')}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#00C8B4]/20 via-[#0B1630] to-[#00C8B4]/20">
            <FolderKanban className="h-12 w-12 text-[#3DDBC9]/70" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#050A16]/80 via-transparent to-transparent" />
        <span className="absolute start-4 top-4 rounded-full border border-white/15 bg-[#050A16]/75 px-3 py-1 text-xs font-medium text-[#EAF0FA] backdrop-blur-md">
          {pick(project, 'categoryLabel')}
        </span>
      </Link>

      <div className="flex flex-1 flex-col p-6">
        <Link to={`/projects/${project.slug}`} className="focus-ring">
          <h3 className="text-lg font-bold text-white transition-colors group-hover:text-[#5EEAD4]">
            {pick(project, 'title')}
          </h3>
        </Link>
        <p className="mt-2.5 flex-1 text-sm leading-relaxed text-[#A7B4D1] line-clamp-3">
          {pick(project, 'summary')}
        </p>

        {Array.isArray(project.technologies) && project.technologies.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {project.technologies.slice(0, 4).map((tech) => (
              <span
                key={tech}
                className="rounded-md border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[11px] font-medium text-[#D5DEF0]"
              >
                {tech}
              </span>
            ))}
          </div>
        )}

        <div className="mt-6 flex items-center justify-between gap-3 border-t border-white/10 pt-4">
          <Link
            to={`/projects/${project.slug}`}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#3DDBC9] transition-colors hover:text-[#2DD4BF]"
          >
            <span>{t.common.viewDetails}</span>
            <Arrow className="h-4 w-4" />
          </Link>

          {project.demoUrl && (
            <a
              href={project.demoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#D5DEF0] transition-colors hover:text-white"
            >
              <span>{t.common.liveDemo}</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
