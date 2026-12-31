import { useEffect, useMemo, useState } from 'react';
import { FolderKanban, Search } from 'lucide-react';
import { apiRequest } from '../api/client';
import { useLanguage } from '../context/LanguageContext';
import { SeoHead } from '../components/ui/SeoHead';
import { FadeInSection } from '../components/ui/MotionPrimitives';
import { ProjectCard } from '../components/ui/ProjectCard';
import { EmptyState } from '../components/ui/EmptyState';

export function ProjectsPage() {
  const { pick, t } = useLanguage();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [search, setSearch] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const res = await apiRequest('/api/public/projects');
        if (active) setProjects(res?.projects || []);
      } catch {
        if (active) setProjects([]);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const categories = useMemo(() => {
    const map = new Map();
    for (const p of projects) {
      if (!map.has(p.category)) {
        map.set(p.category, pick(p, 'categoryLabel') || p.category);
      }
    }
    return Array.from(map.entries()).map(([value, label]) => ({ value, label }));
  }, [projects, pick]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return projects.filter((p) => {
      if (selectedCategory !== 'all' && p.category !== selectedCategory) return false;
      if (!q) return true;
      return (
        p.titleEn?.toLowerCase().includes(q) ||
        p.titleAr?.toLowerCase().includes(q) ||
        p.summaryEn?.toLowerCase().includes(q) ||
        p.summaryAr?.toLowerCase().includes(q) ||
        p.technologies?.some((tech) => tech.toLowerCase().includes(q))
      );
    });
  }, [projects, selectedCategory, search]);

  return (
    <>
      <SeoHead title={t.projectsPage.title} description={t.projectsPage.subtitle} />

      <section className="pb-16 pt-14 sm:pt-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <FadeInSection className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#007EFF]/30 bg-[#007EFF]/10 px-3.5 py-1 text-xs font-semibold text-[#8FC3FF]">
              <FolderKanban className="h-3.5 w-3.5" />
              <span>{t.projectsPage.badge}</span>
            </span>
            <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
              <span className="aurora-gradient-text">{t.projectsPage.title}</span>
            </h1>
            <p className="mt-5 text-base leading-relaxed text-[#AEC8E6] sm:text-lg">
              {t.projectsPage.subtitle}
            </p>
          </FadeInSection>

          {/* Filter & Search Bar */}
          {projects.length > 0 && (
            <div className="mt-10 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedCategory('all')}
                  className={`rounded-xl px-4 py-2 text-sm font-medium transition-all focus-ring ${
                    selectedCategory === 'all'
                      ? 'bg-gradient-to-r from-[#007EFF] to-[#007EFF] text-[#04182F] shadow-glow'
                      : 'border border-white/10 bg-[#123C6B]/75 text-[#DCE9F8] hover:border-[#007EFF]/40 hover:text-white'
                  }`}
                >
                  {t.projectsPage.allCategories}
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat.value}
                    type="button"
                    onClick={() => setSelectedCategory(cat.value)}
                    className={`rounded-xl px-4 py-2 text-sm font-medium transition-all focus-ring ${
                      selectedCategory === cat.value
                        ? 'bg-gradient-to-r from-[#007EFF] to-[#007EFF] text-[#04182F] shadow-glow'
                        : 'border border-white/10 bg-[#123C6B]/75 text-[#DCE9F8] hover:border-[#007EFF]/40 hover:text-white'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>

              <div className="relative w-full lg:w-80">
                <Search className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#86A8CF]" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={t.projectsPage.searchPlaceholder}
                  className="aurora-input ps-10"
                />
              </div>
            </div>
          )}

          <div className="mt-10">
            {loading ? (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="aurora-panel h-80 animate-pulse rounded-2xl" />
                ))}
              </div>
            ) : projects.length === 0 ? (
              <EmptyState
                icon={FolderKanban}
                title={t.projectsPage.emptyTitle}
                description={t.projectsPage.emptyDesc}
                actionLabel={t.nav.requestService}
                actionTo="/contact?tab=request"
              />
            ) : filtered.length === 0 ? (
              <EmptyState
                icon={Search}
                title={t.projectsPage.noMatchesTitle}
                description={t.projectsPage.noMatchesDesc}
                actionLabel={t.projectsPage.allCategories}
                onAction={() => {
                  setSearch('');
                  setSelectedCategory('all');
                }}
              />
            ) : (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {filtered.map((project) => (
                  <ProjectCard key={project.id} project={project} />
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
