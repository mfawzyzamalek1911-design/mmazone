import { useEffect, useState } from 'react';
import { Eye, Trash2, X } from 'lucide-react';
import { AdminContactBlock } from './AdminContactBlock';
import { apiRequest } from '../../api/client';
import { useLanguage } from '../../context/LanguageContext';

const STATUSES = ['ALL', 'NEW', 'IN_REVIEW', 'CONTACTED', 'QUOTED', 'REPLIED', 'CLOSED'];

export function AdminRequestsPage() {
  const { t } = useLanguage();
  const [requests, setRequests] = useState([]);
  const [filter, setFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);
  const [active, setActive] = useState(null);
  const [notes, setNotes] = useState('');
  const [status, setStatus] = useState('NEW');
  const [feedback, setFeedback] = useState('');

  const load = async (st = filter) => {
    setLoading(true);
    try {
      const res = await apiRequest(`/api/admin/requests?status=${st}`);
      setRequests(res.requests || []);
    } catch (err) {
      setFeedback(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load(filter);
  }, [filter]);

  const openItem = (r) => {
    setActive(r);
    setStatus(r.status);
    setNotes(r.internalNotes || '');
  };

  const handleSave = async () => {
    if (!active) return;
    await apiRequest(`/api/admin/requests/${active.id}`, {
      method: 'PATCH',
      body: { status, internalNotes: notes },
    });
    setActive(null);
    await load(filter);
  };

  const handleDelete = async (id) => {
    if (!window.confirm(t.admin.deleteConfirm)) return;
    await apiRequest(`/api/admin/requests/${id}`, { method: 'DELETE' });
    if (active?.id === id) setActive(null);
    await load(filter);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-white sm:text-3xl">{t.admin.requests}</h1>
        <select value={filter} onChange={(e) => setFilter(e.target.value)} className="aurora-input w-44 py-2 text-xs">
          {STATUSES.map((s) => <option key={s} value={s} className="bg-[#0D3058]">{t.admin.statuses?.[s] || s}</option>)}
        </select>
      </div>

      {feedback && <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-200">{feedback}</div>}

      <div className="aurora-panel overflow-hidden rounded-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-start text-sm">
            <thead className="border-b border-white/10 bg-white/[0.03] text-xs uppercase text-[#AEC8E6]">
              <tr>
                <th className="px-5 py-3.5 text-start">{t.admin.table.customer}</th>
                <th className="px-5 py-3.5 text-start">{t.admin.table.service}</th>
                <th className="px-5 py-3.5 text-start">{t.admin.table.method}</th>
                <th className="px-5 py-3.5 text-start">{t.common.status}</th>
                <th className="px-5 py-3.5 text-end">{t.common.actions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {loading ? (
                <tr><td colSpan={5} className="px-5 py-8 text-center text-[#AEC8E6]">{t.common.loading}</td></tr>
              ) : requests.length === 0 ? (
                <tr><td colSpan={5} className="px-5 py-8 text-center text-[#AEC8E6]">{t.common.noData}</td></tr>
              ) : (
                requests.map((r) => (
                  <tr key={r.id} className="hover:bg-white/[0.02]">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-white">
                        {r.refNo ? <span className="me-2 font-mono text-xs text-[#8FC3FF]">#{String(r.refNo).padStart(4, '0')}</span> : null}
                        {r.customerName}
                      </p>
                      <p className="text-xs text-[#AEC8E6]" dir="ltr">{r.email}</p>
                    </td>
                    <td className="px-5 py-4 text-xs text-[#DCE9F8]">{r.serviceName}</td>
                    <td className="px-5 py-4 text-xs text-[#AEC8E6]">{t.admin.methods?.[r.preferredMethod] || r.preferredMethod}</td>
                    <td className="px-5 py-4">
                      <span className="rounded-full border border-[#007EFF]/30 bg-[#007EFF]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#8FC3FF]">
                        {t.admin.statuses?.[r.status] || r.status}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-end">
                      <div className="inline-flex items-center gap-2">
                        <button type="button" onClick={() => openItem(r)} className="rounded-lg border border-white/10 p-2 text-[#DCE9F8] hover:border-[#007EFF]/50 hover:text-white"><Eye className="h-4 w-4" /></button>
                        <button type="button" onClick={() => handleDelete(r.id)} className="rounded-lg border border-red-500/20 p-2 text-red-300 hover:bg-red-500/15"><Trash2 className="h-4 w-4" /></button>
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
          <div className="aurora-panel max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl p-6 sm:p-8">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <h2 className="text-xl font-bold text-white">
                {active.refNo ? <span className="me-2 font-mono text-sm text-[#8FC3FF]">#{String(active.refNo).padStart(4, '0')}</span> : null}
                {active.customerName}
              </h2>
              <button type="button" onClick={() => setActive(null)} className="rounded-lg p-1.5 text-[#AEC8E6] hover:text-white"><X className="h-5 w-5" /></button>
            </div>
            <div className="mt-5 space-y-4 text-sm">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl bg-[#0D3058]/60 p-3"><p className="text-xs text-[#86A8CF]">{t.admin.table.email}</p><p className="text-white" dir="ltr">{active.email}</p></div>
                <div className="rounded-xl bg-[#0D3058]/60 p-3"><p className="text-xs text-[#86A8CF]">{t.admin.table.phone}</p><p className="text-white" dir="ltr">{active.phone}</p></div>
              </div>
              <div className="rounded-xl bg-[#0D3058]/60 p-3"><p className="text-xs text-[#86A8CF]">{t.admin.labels.service}</p><p className="font-semibold text-[#8FC3FF]">{active.serviceName}</p></div>
              {active.budget && <div className="rounded-xl bg-[#0D3058]/60 p-3"><p className="text-xs text-[#86A8CF]">{t.admin.labels.budget}</p><p className="text-white">{active.budget}</p></div>}
              <div className="rounded-xl bg-[#0D3058]/60 p-3"><p className="text-xs text-[#86A8CF]">{t.admin.labels.description}</p><p className="mt-1 whitespace-pre-line text-[#DCE9F8]">{active.description}</p></div>

              <AdminContactBlock
                phone={active.phone}
                email={active.email}
                subject={`[MMA Zone] ${active.serviceName} — ${active.id}`}
                quote={`\n\n----\n${active.customerName} wrote:\n${active.description || ''}`}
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

              <div>
                <label className="mb-1 block text-xs font-medium text-[#DCE9F8]">{t.common.status}</label>
                <select value={status} onChange={(e) => setStatus(e.target.value)} className="aurora-input">
                  {STATUSES.filter((s) => s !== 'ALL').map((s) => <option key={s} value={s} className="bg-[#0D3058]">{t.admin.statuses?.[s] || s}</option>)}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[#DCE9F8]">{t.admin.labels.internalNotes}</label>
                <textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} className="aurora-input" />
              </div>

              <div className="flex justify-end gap-3 border-t border-white/10 pt-4">
                <button type="button" onClick={() => setActive(null)} className="aurora-btn-secondary rounded-xl px-5 py-2.5 text-sm font-semibold">{t.common.cancel}</button>
                <button type="button" onClick={handleSave} className="aurora-btn-primary rounded-xl px-6 py-2.5 text-sm font-semibold">{t.common.save}</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
