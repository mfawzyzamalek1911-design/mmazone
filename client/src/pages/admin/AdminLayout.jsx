import { useState } from 'react';
import { Link, NavLink, Navigate, Outlet, useNavigate } from 'react-router-dom';
import {
  Briefcase,
  FileText,
  FolderKanban,
  Globe,
  Inbox,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  MessageSquareQuote,
  Settings,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { MmaZoneLogo } from '../../components/ui/MmaZoneLogo';
import { AuroraBackground } from '../../components/ui/AuroraBackground';

export function AdminLayout() {
  const { user, isAuthenticated, loading, logout } = useAuth();
  const { t, toggleLang } = useLanguage();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#041A1B] text-sm text-[#A6C6BC]">
        {t.common.loading}
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/admin/login" replace />;
  }

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login', { replace: true });
  };

  const navItems = [
    { to: '/admin', icon: LayoutDashboard, label: t.admin.dashboard, end: true },
    { to: '/admin/services', icon: Briefcase, label: t.admin.services },
    { to: '/admin/projects', icon: FolderKanban, label: t.admin.projects },
    { to: '/admin/requests', icon: Inbox, label: t.admin.requests },
    { to: '/admin/clients', icon: Users, label: t.admin.clientsNav },
    { to: '/admin/messages', icon: Mail, label: t.admin.messages },
    { to: '/admin/team', icon: Users, label: t.admin.team },
    { to: '/admin/testimonials', icon: MessageSquareQuote, label: t.admin.testimonials },
    { to: '/admin/content', icon: FileText, label: t.admin.content },
    { to: '/admin/settings', icon: Settings, label: t.admin.settings },
  ];

  const SidebarBody = () => (
    <div className="flex h-full flex-col">
      <div className="flex h-20 items-center justify-between border-b border-white/10 px-5">
        <Link to="/admin" onClick={() => setSidebarOpen(false)}>
          <MmaZoneLogo />
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="rounded-lg p-1.5 text-[#A6C6BC] hover:text-white lg:hidden"
          aria-label="Close sidebar"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-5" aria-label="Admin Navigation">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-gradient-to-r from-[#53E09E]/25 to-[#53E09E]/20 text-white border border-[#53E09E]/30'
                    : 'text-[#A6C6BC] hover:bg-white/[0.05] hover:text-white border border-transparent'
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t border-white/10 p-4 space-y-2.5">
        <div className="rounded-xl bg-[#041A1B]/70 px-3.5 py-2.5">
          <p className="truncate text-xs font-semibold text-white">{user?.name}</p>
          <p className="truncate text-[11px] text-[#A6C6BC]" dir="ltr">
            {user?.email}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            to="/"
            className="flex-1 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 text-center text-xs font-medium text-[#D6EDE5] hover:text-white"
          >
            {t.admin.backToSite}
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center justify-center rounded-xl border border-red-500/25 bg-red-500/10 px-3 py-2 text-xs font-medium text-red-300 hover:bg-red-500/20"
            title={t.admin.signOut}
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="relative flex min-h-screen bg-[#041A1B]">
      <AuroraBackground intensity="subtle" />

      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-e border-white/10 bg-[#051E1E]/90 backdrop-blur-xl lg:block">
        <div className="sticky top-0 h-screen">
          <SidebarBody />
        </div>
      </aside>

      {/* Mobile Sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setSidebarOpen(false)} />
          <aside className="relative z-10 w-64 border-e border-white/10 bg-[#051E1E]">
            <SidebarBody />
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-white/10 bg-[#041A1B]/80 px-4 backdrop-blur-xl sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-white/[0.04] text-white lg:hidden"
            aria-label="Open sidebar"
          >
            <Menu className="h-5 w-5" />
          </button>
          <span className="text-sm font-semibold text-[#D6EDE5] hidden lg:block">
            MMA Zone Admin CMS
          </span>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={toggleLang}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.04] px-3 py-1.5 text-xs font-semibold text-[#EAF7F2] hover:border-[#53E09E]/50"
            >
              <Globe className="h-3.5 w-3.5 text-[#34D399]" />
              <span>{t.nav.switchLang}</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
