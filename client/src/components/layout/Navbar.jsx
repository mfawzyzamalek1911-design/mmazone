import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Globe, Menu, UserRound, X } from 'lucide-react';
import { MmaZoneLogo } from '../ui/MmaZoneLogo';
import { useLanguage } from '../../context/LanguageContext';
import { useClientSession } from '../../hooks/useClientSession';

export function Navbar() {
  const clientSignedIn = useClientSession();
  const { t, toggleLang } = useLanguage();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  const navLinks = [
    { to: '/', label: t.nav.home, end: true },
    { to: '/software-solutions', label: t.nav.software },
    { to: '/accounting-services', label: t.nav.accounting },
    { to: '/projects', label: t.nav.projects },
    { to: '/about', label: t.nav.about },
    { to: '/team', label: t.nav.team },
    { to: '/contact', label: t.nav.contact },
  ];

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'border-b border-white/10 bg-[#041A1B]/85 backdrop-blur-xl shadow-[0_12px_36px_-18px_rgba(0,0,0,0.85)]'
          : 'border-b border-transparent bg-[#041A1B]/40 backdrop-blur-md'
      }`}
    >
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link to="/" className="shrink-0 rounded-xl focus-ring" aria-label="MMA Zone Home">
          <MmaZoneLogo />
        </Link>

        <nav className="hidden items-center gap-0.5 lg:flex" aria-label="Primary">
          {navLinks.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `whitespace-nowrap rounded-lg px-2.5 py-2 text-[13px] font-medium transition-colors focus-ring xl:px-3 xl:text-sm ${
                  isActive
                    ? 'bg-[#53E09E]/20 text-white'
                    : 'text-[#D6EDE5] hover:bg-white/[0.06] hover:text-white'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden shrink-0 items-center gap-2 lg:flex">
          <button
            type="button"
            onClick={toggleLang}
            className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-white/15 bg-white/[0.04] px-3 py-2 text-xs font-medium text-[#EAF7F2] transition-colors hover:border-[#53E09E]/50 hover:bg-[#53E09E]/10 focus-ring xl:px-3.5 xl:text-sm"
            aria-label="Switch language"
          >
            <Globe className="h-4 w-4 shrink-0 text-[#34D399]" />
            <span>{t.nav.switchLang}</span>
          </button>

          <Link
            to="/account"
            className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-2.5 py-2 text-xs font-medium text-[#A6C6BC] transition-colors hover:text-white focus-ring xl:text-sm"
          >
            <UserRound className="h-4 w-4 shrink-0" />
            <span>{clientSignedIn ? t.nav.account : t.nav.clientLogin}</span>
          </Link>

          <Link
            to="/contact?tab=request"
            className="aurora-btn-primary inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-xl px-3.5 py-2 text-xs font-semibold focus-ring xl:px-4 xl:py-2.5 xl:text-sm"
          >
            {t.nav.requestService}
          </Link>
        </div>

        {/* Tablet & mobile controls */}
        <div className="flex items-center gap-2 lg:hidden">
          <button
            type="button"
            onClick={toggleLang}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.04] px-3 py-2 text-xs font-semibold text-[#EAF7F2] hover:border-[#53E09E]/50 focus-ring"
            aria-label="Switch language"
          >
            <Globe className="h-3.5 w-3.5 text-[#34D399]" />
            <span>{t.nav.switchLang}</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 bg-white/[0.04] text-white hover:bg-white/10 focus-ring"
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.24 }}
            className="overflow-hidden border-t border-white/10 bg-[#041A1B]/95 backdrop-blur-xl lg:hidden"
            aria-label="Mobile"
          >
            <div className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-5 sm:px-6">
              {navLinks.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `rounded-xl px-4 py-3 text-base font-medium transition-colors ${
                      isActive ? 'bg-[#53E09E]/20 text-white' : 'text-[#D6EDE5] hover:bg-white/[0.06] hover:text-white'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
              <div className="mt-4 flex flex-col gap-2.5 border-t border-white/10 pt-4">
                <Link
                  to="/account"
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/10 px-5 py-2.5 text-sm font-medium text-[#D6EDE5]"
                >
                  <UserRound className="h-4 w-4" />
                  {clientSignedIn ? t.nav.account : t.nav.clientLogin}
                </Link>
                <Link
                  to="/contact?tab=request"
                  className="aurora-btn-primary inline-flex items-center justify-center rounded-xl px-5 py-3 text-sm font-semibold"
                >
                  {t.nav.requestService}
                </Link>
                <Link
                  to="/admin"
                  className="aurora-btn-secondary inline-flex items-center justify-center rounded-xl px-5 py-2.5 text-sm font-medium"
                >
                  {t.footer.adminPortal}
                </Link>
              </div>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
