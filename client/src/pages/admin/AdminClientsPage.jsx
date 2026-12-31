import { useEffect, useState } from 'react';
import { KeyRound, Users } from 'lucide-react';
import { apiRequest } from '../../api/client';
import { useLanguage } from '../../context/LanguageContext';

export function AdminClientsPage() {
  const { t } = useLanguage();
  const c = t.admin.clients;
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [issued, setIssued] = useState(null);
  const [busy, setBusy] = useState('');
  const [confirming, setConfirming] = useState('');

  async function load() {
    setLoading(true);
    try {
      const res = await apiRequest('/api/admin/clients');
      setClients(Array.isArray(res.clients) ? res.clients : []);
    } catch {
      setError(c.loadFailed);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function resetPassword(client) {
    setConfirming('');
    setBusy(client.id);
    setError('');
    try {
      const res = await apiRequest(`/api/admin/clients/${client.id}/password`, { method: 'POST', body: {} });
      setIssued({ client, password: res.password });
    } catch {
      setError(c.resetFailed);
    } finally {
      setBusy('');
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-white">{c.title}</h1>
          <p className="mt-1 text-sm text-[#AEC8E6]">{c.subtitle}</p>
        </div>
      </div>

      {error && <p className="mt-4 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-200">{error}</p>}

      {issued && (
        <div className="mt-4 rounded-xl border border-[#007EFF]/40 bg-[#007EFF]/10 p-4">
          <p className="text-sm font-semibold text-white">{c.issuedTitle}</p>
          <p className="mt-1 text-xs text-[#DCE9F8]">
            {issued.client.name} · <span dir="ltr">{issued.client.email}</span>
          </p>
          <p className="mt-3 font-mono text-lg font-bold text-[#8FC3FF]" dir="ltr">{issued.password}</p>
          <p className="mt-2 text-xs text-[#AEC8E6]">{c.issuedHint}</p>
          <button type="button" onClick={() => setIssued(null)} className="mt-3 rounded-lg border border-white/15 px-3 py-1.5 text-xs font-semibold text-[#DCE9F8] hover:text-white">
            {t.common.close}
          </button>
        </div>
      )}

      <div className="mt-6 overflow-hidden rounded-2xl border border-white/10">
        <table className="w-full text-sm">
          <thead className="bg-white/[0.03]">
            <tr>
              <th className="px-5 py-3.5 text-start text-xs font-semibold text-[#AEC8E6]">{t.admin.table.name}</th>
              <th className="px-5 py-3.5 text-start text-xs font-semibold text-[#AEC8E6]">{t.admin.table.email}</th>
              <th className="px-5 py-3.5 text-start text-xs font-semibold text-[#AEC8E6]">{t.admin.table.phone}</th>
              <th className="px-5 py-3.5 text-start text-xs font-semibold text-[#AEC8E6]">{c.requestsCount}</th>
              <th className="px-5 py-3.5 text-end text-xs font-semibold text-[#AEC8E6]">{c.actions}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10">
            {loading ? (
              <tr><td colSpan={5} className="px-5 py-8 text-center text-[#AEC8E6]">{t.common.loading}</td></tr>
            ) : clients.length === 0 ? (
              <tr><td colSpan={5} className="px-5 py-8 text-center text-[#AEC8E6]"><Users className="mx-auto mb-2 h-5 w-5" />{c.empty}</td></tr>
            ) : (
              clients.map((cl) => (
                <tr key={cl.id} className="hover:bg-white/[0.02]">
                  <td className="px-5 py-4 font-semibold text-white">{cl.name}</td>
                  <td className="px-5 py-4 text-xs text-[#DCE9F8]" dir="ltr">{cl.email}</td>
                  <td className="px-5 py-4 text-xs text-[#DCE9F8]" dir="ltr">{cl.phone || '—'}</td>
                  <td className="px-5 py-4 text-xs text-[#AEC8E6]">{cl.requestCount}</td>
                  <td className="px-5 py-4 text-end">
                    {confirming === cl.id ? (
                      <span className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          disabled={busy === cl.id}
                          onClick={() => resetPassword(cl)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-[#007EFF]/50 bg-[#007EFF]/15 px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-50"
                        >
                          <KeyRound className="h-3.5 w-3.5" /> {c.confirmYes}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirming('')}
                          className="rounded-lg border border-white/10 px-2.5 py-1.5 text-xs font-semibold text-[#AEC8E6] hover:text-white"
                        >
                          {t.common.cancel}
                        </button>
                      </span>
                    ) : (
                      <button
                        type="button"
                        disabled={busy === cl.id}
                        onClick={() => setConfirming(cl.id)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 px-3 py-1.5 text-xs font-semibold text-[#DCE9F8] hover:border-[#007EFF]/50 hover:text-white disabled:opacity-50"
                      >
                        <KeyRound className="h-3.5 w-3.5" /> {c.reset}
                      </button>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
