import { Link } from 'react-router-dom';
import { Lock, Mail, MapPin, Phone } from 'lucide-react';
import { WhatsAppIcon } from '../ui/WhatsAppIcon';
import { MmaZoneLogo } from '../ui/MmaZoneLogo';
import { useLanguage } from '../../context/LanguageContext';
import { useSite } from '../../context/SiteContext';

export function Footer() {
  const { lang, pick, t } = useLanguage();
  const { settings, services } = useSite();
  const year = new Date().getFullYear();

  const softwarePreview = services.filter((s) => s.category === 'SOFTWARE').slice(0, 4);
  const footerContacts = Array.isArray(settings?.contacts) ? settings.contacts : [];
  const accountingPreview = services.filter((s) => s.category === 'ACCOUNTING').slice(0, 4);
  const address = lang === 'ar' ? settings?.addressAr : settings?.addressEn;

  return (
    <footer className="relative mt-24 border-t border-white/10 bg-[#06182B]/90 backdrop-blur-xl">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Link to="/" className="inline-block focus-ring rounded-xl">
              <MmaZoneLogo />
            </Link>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-[#AEC8E6]">{t.footer.desc}</p>
            <p className="mt-4 text-xs font-medium tracking-wide text-[#8FC3FF]">
              {lang === 'ar' ? settings?.taglineAr : settings?.taglineEn}
            </p>
          </div>

          <div className="grid gap-8 sm:grid-cols-3 lg:col-span-8">
            <div>
              <h3 className="text-sm font-semibold text-white">{t.footer.companyHeading}</h3>
              <ul className="mt-4 space-y-2.5 text-sm text-[#AEC8E6]">
                <li>
                  <Link to="/about" className="transition-colors hover:text-white">
                    {t.nav.about}
                  </Link>
                </li>
                <li>
                  <Link to="/projects" className="transition-colors hover:text-white">
                    {t.nav.projects}
                  </Link>
                </li>
                <li>
                  <Link to="/team" className="transition-colors hover:text-white">
                    {t.nav.team}
                  </Link>
                </li>
                <li>
                  <Link to="/contact" className="transition-colors hover:text-white">
                    {t.nav.contact}
                  </Link>
                </li>
                <li>
                  <Link to="/contact?tab=request" className="transition-colors hover:text-[#8FC3FF]">
                    {t.footer.directRequest}
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-white">{t.footer.servicesHeading}</h3>
              <ul className="mt-4 space-y-2.5 text-sm text-[#AEC8E6]">
                {softwarePreview.map((s) => (
                  <li key={s.slug}>
                    <Link to={`/services/${s.slug}`} className="transition-colors hover:text-white">
                      {pick(s, 'title')}
                    </Link>
                  </li>
                ))}
                {accountingPreview.slice(0, 2).map((s) => (
                  <li key={s.slug}>
                    <Link to={`/services/${s.slug}`} className="transition-colors hover:text-white">
                      {pick(s, 'title')}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-white">{t.footer.contactHeading}</h3>
              <ul className="mt-4 space-y-3 text-sm text-[#AEC8E6]">
                {settings?.email && (
                  <li className="flex items-start gap-2.5">
                    <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#8FC3FF]" />
                    <a href={`mailto:${settings.email}`} className="break-all transition-colors hover:text-white">
                      {settings.email}
                    </a>
                  </li>
                )}
                {footerContacts.length > 0 ? (
                  <li className="flex items-start gap-2.5">
                    <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#8FC3FF]" />
                    <ul className="space-y-2">
                      {footerContacts.map((c) => {
                        const digits = String(c.phone || '').replace(/[^0-9]/g, '');
                        const who = lang === 'ar' ? c.nameAr : c.nameEn;
                        return (
                          <li key={digits} className="leading-relaxed">
                            <span className="block text-xs text-[#AEC8E6]">{who}</span>
                            <a href={`tel:+${digits}`} dir="ltr" className="transition-colors hover:text-white">
                              +{digits}
                            </a>
                            <a
                              href={`https://wa.me/${digits}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label={`WhatsApp ${who}`}
                              title={`WhatsApp ${who}`}
                              className="ms-2 inline-flex h-5 w-5 translate-y-0.5 items-center justify-center rounded text-[#4A97FF] transition-colors hover:text-[#8FC3FF]"
                            >
                              <WhatsAppIcon className="h-3.5 w-3.5" />
                            </a>
                          </li>
                        );
                      })}
                    </ul>
                  </li>
                ) : settings?.phone ? (
                  <li className="flex items-start gap-2.5">
                    <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#8FC3FF]" />
                    <a href={`tel:${settings.phone}`} dir="ltr" className="transition-colors hover:text-white">
                      {settings.phone}
                    </a>
                  </li>
                ) : null}
                {address && (
                  <li className="flex items-start gap-2.5">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#8FC3FF]" />
                    <span>{address}</span>
                  </li>
                )}
                {!settings?.email && !settings?.phone && !address && (
                  <li className="text-xs leading-relaxed text-[#86A8CF]">{t.contactPage.infoNotSet}</li>
                )}
                <li className="pt-2">
                  <Link
                    to="/admin"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs font-medium text-[#DCE9F8] transition-colors hover:border-[#007EFF]/50 hover:text-white"
                  >
                    <Lock className="h-3.5 w-3.5 text-[#5EA9FF]" />
                    <span>{t.footer.adminPortal}</span>
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-8 text-xs text-[#86A8CF] sm:flex-row sm:items-center">
          <p>
            © {year} {settings?.companyName || 'MMA Zone'}. {t.common.copyright}
          </p>
          <p>{t.common.privacyNote}</p>
        </div>
      </div>
    </footer>
  );
}
