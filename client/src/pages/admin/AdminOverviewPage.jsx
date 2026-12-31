import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, FolderKanban, Inbox, Mail, MessageSquareQuote, Users } from 'lucide-react';
import { apiRequest } from '../../api/client';
import { useLanguage } from '../../context/LanguageContext';

export function AdminOverviewPage() {
  const { t } = useLanguage();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const res = await apiRequest('/api/admin/overview');
        if (active) setData(res);
      } catch (err) {
        if (active) setError(err.message || 'Could not load overview.');
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{[1, 2, 3, 4, 5, 6].map((i) => <div key={i} className="aurora-panel h-28 animate-pulse rounded-2xl" />)}</div>;
  }

  if (error) {
    return <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-6 text-sm text-red-200">{error}</div>;
  }

  const counts = data?.counts || {};
  const cards = [
    { label: t.admin.services, value: counts.services ?? 0, sub: `${counts.softwareServices ?? 0} / ${counts.accountingServices ?? 0}`, icon: Briefcase, to: '/admin/services', color: 'text-[#6EE7B7]' },
    { label: t.admin.projects, value: counts.projects ?? 0, sub: `${counts.publishedProjects ?? 0} ${t.common.published}`, icon: FolderKanban, to: '/admin/projects', color: 'text-[#34D399]' },
    { label: t.admin.requests, value: counts.requests ?? 0, sub: `${counts.newRequests ?? 0} NEW`, icon: Inbox, to: '/admin/requests', color: 'text-emerald-400' },
    { label: t.admin.messages, value: counts.messages ?? 0, sub: `${counts.unreadMessages ?? 0} UNREAD`, icon: Mail, to: '/admin/messages', color: 'text-amber-400' },
    { label: t.admin.team, value: counts.team ?? 0, sub: '', icon: Users, to: '/admin/team', color: 'text-[#B6F5DA]' },
    { label: t.admin.testimonials, value: counts.publishedTestimonials ?? 0, sub: t.common.published, icon: MessageSquareQuote, to: '/admin/testimonials', color: 'text-[#8AEBC0]' },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-white sm:text-3xl">{t.admin.dashboard}</h1>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.to}
              to={card.to}
              className="aurora-panel aurora-panel-hover flex items-center justify-between rounded-2xl p-6"
            >
              <div>
                <p className="text-sm font-medium text-[#A6C6BC]">{card.label}</p>
                <p className="mt-2 text-3xl font-extrabold text-white tabular-nums">{card.value}</p>
                {card.sub && <p className="mt-1 text-xs text-[#7FA39A]">{card.sub}</p>}
              </div>
              <div className={`flex h-12 w-12 items-center justify-center rounded-xl bg-white/[0.05] ${card.color}`}>
                <Icon className="h-6 w-6" />
              </div>
            </Link>
          );
        })}
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <div className="aurora-panel rounded-2xl p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-white">{t.admin.requests}</h2>
            <Link to="/admin/requests" className="text-xs font-semibold text-[#8AEBC0] hover:underline">
              {t.common.viewAll}
            </Link>
          </div>
          <div className="mt-4 divide-y divide-white/10">
            {(data?.recentRequests || []).length === 0 ? (
              <p className="py-6 text-sm text-[#7FA39A]">{t.common.noData}</p>
            ) : (
              data.recentRequests.map((req) => (
                <div key={req.id} className="flex items-center justify-between gap-4 py-3.5">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-white">{req.customerName}</p>
                    <p className="truncate text-xs text-[#A6C6BC]">{req.serviceName}</p>
                  </div>
                  <span className="shrink-0 rounded-full border border-[#53E09E]/30 bg-[#53E09E]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#8AEBC0]">
                    {req.status}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="aurora-panel rounded-2xl p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-white">{t.admin.messages}</h2>
            <Link to="/admin/messages" className="text-xs font-semibold text-[#8AEBC0] hover:underline">
              {t.common.viewAll}
            </Link>
          </div>
          <div className="mt-4 divide-y divide-white/10">
            {(data?.recentMessages || []).length === 0 ? (
              <p className="py-6 text-sm text-[#7FA39A]">{t.common.noData}</p>
            ) : (
              data.recentMessages.map((msg) => (
                <div key={msg.id} className="flex items-center justify-between gap-4 py-3.5">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-white">{msg.name}</p>
                    <p className="truncate text-xs text-[#A6C6BC]">{msg.subject}</p>
                  </div>
                  <span className="shrink-0 rounded-full border border-white/15 bg-white/[0.05] px-2.5 py-0.5 text-[11px] font-semibold text-[#D6EDE5]">
                    {msg.status}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
