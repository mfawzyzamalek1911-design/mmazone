import { useEffect, useState } from 'react';
import { Eye, Trash2, X } from 'lucide-react';
import { AdminContactBlock } from './AdminContactBlock';
import { apiRequest } from '../../api/client';
import { useLanguage } from '../../context/LanguageContext';

const STATUSES = ['ALL', 'UNREAD', 'READ', 'REPLIED', 'ARCHIVED'];

export function AdminMessagesPage() {
  const { t } = useLanguage();
  const [messages, setMessages] = useState([]);
  const [filter, setFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [active, setActive] = useState(null);

  const load = async (st = filter) => {
    setLoading(true);
    try {
      const res = await apiRequest(`/api/admin/messages?status=${st}`);
      setMessages(res.messages || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load(filter);
  }, [filter]);

  const openItem = async (msg) => {
    setActive(msg);
    if (msg.status === 'UNREAD') {
      await apiRequest(`/api/admin/messages/${msg.id}`, { method: 'PATCH', body: { status: 'READ' } });
      load(filter);
    }
  };

  const updateStatus = async (id, status) => {
    await apiRequest(`/api/admin/messages/${id}`, { method: 'PATCH', body: { status } });
    setActive((prev) => (prev ? { ...prev, status } : null));
    load(filter);
  };

  const handleDelete = async (id) => {
    if (!window.confirm(t.admin.deleteConfirm)) return;
    await apiRequest(`/api/admin/messages/${id}`, { method: 'DELETE' });
    if (active?.id === id) setActive(null);
    load(filter);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-white sm:text-3xl">{t.admin.messages}</h1>
        <select value={filter} onChange={(e) => setFilter(e.target.value)} className="aurora-input w-44 py-2 text-xs">
          {STATUSES.map((s) => <option key={s} value={s} className="bg-[#080F1F]">{s}</option>)}
        </select>
      </div>

      <div className="aurora-panel overflow-hidden rounded-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-start text-sm">
            <thead className="border-b border-white/10 bg-white/[0.03] text-xs uppercase text-[#94A3B8]">
              <tr>
                <th className="px-5 py-3.5 text-start">{t.admin.table.sender}</th>
                <th className="px-5 py-3.5 text-start">{t.admin.table.subject}</th>
                <th className="px-5 py-3.5 text-start">{t.common.status}</th>
                <th className="px-5 py-3.5 text-end">{t.common.actions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {loading ? (
                <tr><td colSpan={4} className="px-5 py-8 text-center text-[#94A3B8]">{t.common.loading}</td></tr>
              ) : messages.length === 0 ? (
                <tr><td colSpan={4} className="px-5 py-8 text-center text-[#94A3B8]">{t.common.noData}</td></tr>
              ) : (
                messages.map((m) => (
                  <tr key={m.id} className="hover:bg-white/[0.02]">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-white">{m.name}</p>
                      <p className="text-xs text-[#94A3B8]" dir="ltr">{m.email}</p>
                    </td>
                    <td className="px-5 py-4 text-xs text-[#CBD5E1]">{m.subject}</td>
                    <td className="px-5 py-4">
                      <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${m.status === 'UNREAD' ? 'bg-amber-500/20 text-amber-300' : 'bg-white/10 text-[#CBD5E1]'}`}>
                        {t.admin.statuses?.[m.status] || m.status}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-end">
                      <div className="inline-flex items-center gap-2">
                        <button type="button" onClick={() => openItem(m)} className="rounded-lg border border-white/10 p-2 text-[#CBD5E1] hover:border-[#06B6D4]/50 hover:text-white"><Eye className="h-4 w-4" /></button>
                        <button type="button" onClick={() => handleDelete(m.id)} className="rounded-lg border border-red-500/20 p-2 text-red-300 hover:bg-red-500/15"><Trash2 className="h-4 w-4" /></button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {active && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="aurora-panel w-full max-w-xl rounded-3xl p-6 sm:p-8">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <h2 className="text-lg font-bold text-white">
                {active.refNo ? <span className="me-2 font-mono text-sm text-[#67E8F9]">#{String(active.refNo).padStart(4, '0')}</span> : null}
                {active.subject}
              </h2>
              <button type="button" onClick={() => setActive(null)} className="rounded-lg p-1.5 text-[#94A3B8] hover:text-white"><X className="h-5 w-5" /></button>
            </div>
            <div className="mt-5 space-y-4 text-sm">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl bg-[#080F1F]/60 p-3"><p className="text-xs text-[#64748B]">{t.admin.labels.name}</p><p className="text-white">{active.name}</p></div>
                <div className="rounded-xl bg-[#080F1F]/60 p-3"><p className="text-xs text-[#64748B]">{t.admin.table.email}</p><p className="text-white" dir="ltr">{active.email}</p></div>
              </div>
              {active.phone && <div className="rounded-xl bg-[#080F1F]/60 p-3"><p className="text-xs text-[#64748B]">{t.admin.table.phone}</p><p className="text-white" dir="ltr">{active.phone}</p></div>}
              <div className="rounded-xl bg-[#080F1F]/60 p-4"><p className="whitespace-pre-line text-[#CBD5E1]">{active.message}</p></div>

              <AdminContactBlock
                phone={active.phone}
                email={active.email}
                subject={`[MMA Zone] Re: ${active.subject || ''}`}
                quote={`\n\n----\n${active.name || ''} wrote:\n${active.message || ''}`}
                labels={{
                  heading: t.admin.contactBlock.heading,
                  call: t.admin.contactBlock.call,
                  whatsapp: t.admin.contactBlock.whatsapp,
                  copy: t.admin.contactBlock.copy,
                  copied: t.admin.contactBlock.copied,
                  reply: t.admin.contactBlock.reply,
                  replyHint: t.admin.contactBlock.replyHint,
                }}
              />
              <div className="flex flex-wrap justify-between gap-3 border-t border-white/10 pt-4">
                <div className="flex gap-2">
                  {['READ', 'REPLIED', 'ARCHIVED'].map((st) => (
                    <button key={st} type="button" onClick={() => updateStatus(active.id, st)} className="rounded-lg border border-white/15 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-[#E2E8F0] hover:border-[#06B6D4]/50">
                      {st}
                    </button>
                  ))}
                </div>
                <button type="button" onClick={() => setActive(null)} className="aurora-btn-secondary rounded-xl px-5 py-2 text-sm font-semibold">{t.common.close}</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
