import { useEffect, useState } from 'react';
import { Pencil, Plus, Trash2, X } from 'lucide-react';
import { apiRequest } from '../../api/client';
import { useLanguage } from '../../context/LanguageContext';

const emptyForm = {
  authorNameEn: '',
  authorNameAr: '',
  roleEn: '',
  roleAr: '',
  companyEn: '',
  companyAr: '',
  quoteEn: '',
  quoteAr: '',
  rating: 5,
  published: false,
  sortOrder: 0,
};

export function AdminTestimonialsPage() {
  const { t, pick } = useLanguage();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  const load = async () => {
    setLoading(true);
    try {
      const res = await apiRequest('/api/admin/testimonials');
      setItems(res.testimonials || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditingId(item.id);
    setForm({
      authorNameEn: item.authorNameEn,
      authorNameAr: item.authorNameAr,
      roleEn: item.roleEn || '',
      roleAr: item.roleAr || '',
      companyEn: item.companyEn || '',
      companyAr: item.companyAr || '',
      quoteEn: item.quoteEn,
      quoteAr: item.quoteAr,
      rating: item.rating ?? 5,
      published: item.published,
      sortOrder: item.sortOrder ?? 0,
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFeedback({ type: '', text: '' });
    try {
      const payload = {
        ...form,
        rating: Number(form.rating) || 5,
        sortOrder: Number(form.sortOrder) || 0,
      };
      if (editingId) {
        await apiRequest(`/api/admin/testimonials/${editingId}`, { method: 'PUT', body: payload });
      } else {
        await apiRequest('/api/admin/testimonials', { method: 'POST', body: payload });
      }
      setModalOpen(false);
      setFeedback({ type: 'success', text: t.admin.savedSuccess });
      await load();
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm(t.admin.deleteConfirm)) return;
    await apiRequest(`/api/admin/testimonials/${id}`, { method: 'DELETE' });
    await load();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white sm:text-3xl">{t.admin.testimonials}</h1>
          <p className="mt-1 text-xs text-[#94A3B8]">
            Only publish real, verified client testimonials with permission.
          </p>
        </div>
        <button type="button" onClick={openCreate} className="aurora-btn-primary inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold">
          <Plus className="h-4 w-4" />
          <span>{t.common.create}</span>
        </button>
      </div>

      {feedback.text && (
        <div className={`rounded-xl border p-3.5 text-sm ${feedback.type === 'error' ? 'border-red-500/35 bg-red-500/10 text-red-200' : 'border-emerald-500/35 bg-emerald-500/10 text-emerald-200'}`}>
          {feedback.text}
        </div>
      )}

      <div className="aurora-panel overflow-hidden rounded-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-start text-sm">
            <thead className="border-b border-white/10 bg-white/[0.03] text-xs uppercase text-[#94A3B8]">
              <tr>
                <th className="px-5 py-3.5 text-start">{t.admin.table.author}</th>
                <th className="px-5 py-3.5 text-start">{t.admin.table.company}</th>
                <th className="px-5 py-3.5 text-start">{t.common.status}</th>
                <th className="px-5 py-3.5 text-end">{t.common.actions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {loading ? (
                <tr><td colSpan={4} className="px-5 py-8 text-center text-[#94A3B8]">{t.common.loading}</td></tr>
              ) : items.length === 0 ? (
                <tr><td colSpan={4} className="px-5 py-8 text-center text-[#94A3B8]">{t.common.noData}</td></tr>
              ) : (
                items.map((item) => (
                  <tr key={item.id} className="hover:bg-white/[0.02]">
                    <td className="px-5 py-4 font-semibold text-white">{pick(item, 'authorName')}</td>
                    <td className="px-5 py-4 text-xs text-[#94A3B8]">{pick(item, 'company') || '—'}</td>
                    <td className="px-5 py-4 text-xs">
                      <span className={`rounded-full px-2.5 py-1 font-medium ${item.published ? 'bg-emerald-500/15 text-emerald-300' : 'bg-white/10 text-[#94A3B8]'}`}>
                        {item.published ? t.common.published : t.common.draft}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-end">
                      <div className="inline-flex items-center gap-2">
                        <button type="button" onClick={() => openEdit(item)} className="rounded-lg border border-white/10 p-2 text-[#CBD5E1] hover:border-[#06B6D4]/50 hover:text-white"><Pencil className="h-4 w-4" /></button>
                        <button type="button" onClick={() => handleDelete(item.id)} className="rounded-lg border border-red-500/20 p-2 text-red-300 hover:bg-red-500/15"><Trash2 className="h-4 w-4" /></button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="aurora-panel max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl p-6 sm:p-8">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <h2 className="text-xl font-bold text-white">{editingId ? t.common.edit : t.common.create} — {t.admin.testimonials}</h2>
              <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg p-1.5 text-[#94A3B8] hover:text-white"><X className="h-5 w-5" /></button>
            </div>

            <form onSubmit={handleSubmit} className="mt-6 space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div><label className="mb-1 block text-xs text-[#CBD5E1]">Author Name (EN)</label><input required dir="ltr" value={form.authorNameEn} onChange={(e) => setForm((p) => ({ ...p, authorNameEn: e.target.value }))} className="aurora-input" /></div>
                <div><label className="mb-1 block text-xs text-[#CBD5E1]">Author Name (AR)</label><input required dir="rtl" value={form.authorNameAr} onChange={(e) => setForm((p) => ({ ...p, authorNameAr: e.target.value }))} className="aurora-input" /></div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div><label className="mb-1 block text-xs text-[#CBD5E1]">Role (EN)</label><input dir="ltr" value={form.roleEn} onChange={(e) => setForm((p) => ({ ...p, roleEn: e.target.value }))} className="aurora-input" /></div>
                <div><label className="mb-1 block text-xs text-[#CBD5E1]">Role (AR)</label><input dir="rtl" value={form.roleAr} onChange={(e) => setForm((p) => ({ ...p, roleAr: e.target.value }))} className="aurora-input" /></div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div><label className="mb-1 block text-xs text-[#CBD5E1]">Company (EN)</label><input dir="ltr" value={form.companyEn} onChange={(e) => setForm((p) => ({ ...p, companyEn: e.target.value }))} className="aurora-input" /></div>
                <div><label className="mb-1 block text-xs text-[#CBD5E1]">Company (AR)</label><input dir="rtl" value={form.companyAr} onChange={(e) => setForm((p) => ({ ...p, companyAr: e.target.value }))} className="aurora-input" /></div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div><label className="mb-1 block text-xs text-[#CBD5E1]">Quote (EN)</label><textarea rows={3} required dir="ltr" value={form.quoteEn} onChange={(e) => setForm((p) => ({ ...p, quoteEn: e.target.value }))} className="aurora-input" /></div>
                <div><label className="mb-1 block text-xs text-[#CBD5E1]">Quote (AR)</label><textarea rows={3} required dir="rtl" value={form.quoteAr} onChange={(e) => setForm((p) => ({ ...p, quoteAr: e.target.value }))} className="aurora-input" /></div>
              </div>
              <div className="flex flex-wrap items-center gap-6">
                <label className="inline-flex items-center gap-2 text-sm text-[#E2E8F0]">
                  <span>{t.admin.labels.rating}</span>
                  <input type="number" min={1} max={5} value={form.rating} onChange={(e) => setForm((p) => ({ ...p, rating: e.target.value }))} className="aurora-input w-20 py-1.5" />
                </label>
                <label className="inline-flex items-center gap-2 text-sm text-[#E2E8F0]">
                  <input type="checkbox" checked={form.published} onChange={(e) => setForm((p) => ({ ...p, published: e.target.checked }))} />
                  <span>{t.common.published}</span>
                </label>
              </div>
              <div className="flex justify-end gap-3 border-t border-white/10 pt-4">
                <button type="button" onClick={() => setModalOpen(false)} className="aurora-btn-secondary rounded-xl px-5 py-2.5 text-sm font-semibold">{t.common.cancel}</button>
                <button type="submit" disabled={saving} className="aurora-btn-primary rounded-xl px-6 py-2.5 text-sm font-semibold disabled:opacity-60">{saving ? t.common.saving : t.common.save}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
