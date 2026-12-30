import { useEffect, useState } from 'react';
import { Linkedin, Mail, Users } from 'lucide-react';
import { apiRequest } from '../api/client';
import { useLanguage } from '../context/LanguageContext';
import { SeoHead } from '../components/ui/SeoHead';
import { FadeInSection, StaggerContainer, StaggerItem } from '../components/ui/MotionPrimitives';
import { EmptyState } from '../components/ui/EmptyState';

export function TeamPage() {
  const { pick, t } = useLanguage();
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const res = await apiRequest('/api/public/team');
        if (active) setMembers(res?.members || []);
      } catch {
        if (active) setMembers([]);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      <SeoHead title={t.teamPage.title} description={t.teamPage.subtitle} />

      <section className="pb-16 pt-14 sm:pt-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <FadeInSection className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#2563EB]/40 bg-[#2563EB]/15 px-3.5 py-1 text-xs font-semibold text-[#93C5FD]">
              <Users className="h-3.5 w-3.5" />
              <span>{t.teamPage.badge}</span>
            </span>
            <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
              <span className="aurora-gradient-text">{t.teamPage.title}</span>
            </h1>
            <p className="mt-5 text-base leading-relaxed text-[#94A3B8] sm:text-lg">
              {t.teamPage.subtitle}
            </p>
          </FadeInSection>

          <div className="mt-12">
            {loading ? (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="aurora-panel h-80 animate-pulse rounded-2xl" />
                ))}
              </div>
            ) : members.length === 0 ? (
              <EmptyState
                icon={Users}
                title={t.teamPage.emptyTitle}
                description={t.teamPage.emptyDesc}
                actionLabel={t.nav.contact}
                actionTo="/contact"
              />
            ) : (
              <StaggerContainer className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {members.map((member) => (
                  <StaggerItem key={member.id}>
                    <article className="aurora-panel aurora-panel-hover flex h-full flex-col overflow-hidden rounded-2xl">
                      <div className="aspect-[4/3] w-full bg-[#0D1629]">
                        {member.imageUrl ? (
                          <img
                            src={member.imageUrl}
                            alt={pick(member, 'name')}
                            loading="lazy"
                            className="h-full w-full object-cover object-top"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#2563EB]/20 to-[#06B6D4]/20">
                            <Users className="h-14 w-14 text-[#60A5FA]/70" />
                          </div>
                        )}
                      </div>
                      <div className="flex flex-1 flex-col p-6">
                        <h2 className="text-lg font-bold text-white">{pick(member, 'name')}</h2>
                        <p className="mt-1 text-sm font-medium text-[#22D3EE]">{pick(member, 'role')}</p>
                        {pick(member, 'bio') && (
                          <p className="mt-3 flex-1 text-sm leading-relaxed text-[#94A3B8]">
                            {pick(member, 'bio')}
                          </p>
                        )}
                        {(member.email || member.linkedinUrl) && (
                          <div className="mt-5 flex items-center gap-3 border-t border-white/10 pt-4">
                            {member.email && (
                              <a
                                href={`mailto:${member.email}`}
                                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#CBD5E1] hover:text-white"
                              >
                                <Mail className="h-3.5 w-3.5 text-[#06B6D4]" />
                                <span>{t.teamPage.emailLabel}</span>
                              </a>
                            )}
                            {member.linkedinUrl && (
                              <a
                                href={member.linkedinUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#CBD5E1] hover:text-white"
                              >
                                <Linkedin className="h-3.5 w-3.5 text-[#60A5FA]" />
                                <span>{t.teamPage.linkedinLabel}</span>
                              </a>
                            )}
                          </div>
                        )}
                      </div>
                    </article>
                  </StaggerItem>
                ))}
              </StaggerContainer>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
