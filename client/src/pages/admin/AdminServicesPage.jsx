import { useEffect, useState } from 'react';
import { Pencil, Plus, Trash2, X } from 'lucide-react';
import { apiRequest } from '../../api/client';
import { useLanguage } from '../../context/LanguageContext';
import { useSite } from '../../context/SiteContext';
import { SERVICE_ICON_OPTIONS } from '../../lib/icons';

const emptyForm = {
  slug: '',
  category: 'SOFTWARE',
  icon: 'Code2',
  titleEn: '',
  titleAr: '',
  summaryEn: '',
  summaryAr: '',
  descriptionEn: '',
  descriptionAr: '',
  featuresEn: '',
  featuresAr: '',
  deliverablesEn: '',
  deliverablesAr: '',
  featured: false,
  published: true,
  sortOrder: 0,
};

const toLines = (arr) => (Array.isArray(arr) ? arr.join('\n') : '');
const fromLines = (str) =>
  str
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean);

export function AdminServicesPage() {
  const { t, pick } = useLanguage();
  const { refreshSite } = useSite();
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  const load = async () => {
    setLoading(true);
    try {
      const res = await apiRequest('/api/admin/services');
      setServices(res.services || []);
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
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

  const openEdit = (s) => {
    setEditingId(s.id);
    setForm({
      slug: s.slug,
      category: s.category,
      icon: s.icon,
      titleEn: s.titleEn,
      titleAr: s.titleAr,
      summaryEn: s.summaryEn,
      summaryAr: s.summaryAr,
      descriptionEn: s.descriptionEn,
      descriptionAr: s.descriptionAr,
      featuresEn: toLines(s.featuresEn),
      featuresAr: toLines(s.featuresAr),
      deliverablesEn: toLines(s.deliverablesEn),
      deliverablesAr: toLines(s.deliverablesAr),
      featured: s.featured,
      published: s.published,
      sortOrder: s.sortOrder ?? 0,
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
        sortOrder: Number(form.sortOrder) || 0,
        featuresEn: fromLines(form.featuresEn),
        featuresAr: fromLines(form.featuresAr),
        deliverablesEn: fromLines(form.deliverablesEn),
        deliverablesAr: fromLines(form.deliverablesAr),
      };
      if (editingId) {
        await apiRequest(`/api/admin/services/${editingId}`, { method: 'PUT', body: payload });
      } else {
        await apiRequest('/api/admin/services', { method: 'POST', body: payload });
      }
      setModalOpen(false);
      setFeedback({ type: 'success', text: t.admin.savedSuccess });
      await Promise.all([load(), refreshSite()]);
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm(t.admin.deleteConfirm)) return;
    try {
      await apiRequest(`/api/admin/services/${id}`, { method: 'DELETE' });
      setFeedback({ type: 'success', text: t.admin.deletedSuccess });
      await Promise.all([load(), refreshSite()]);
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-white sm:text-3xl">{t.admin.services}</h1>
        <button type="button" onClick={openCreate} className="aurora-btn-primary inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold">
          <Plus className="h-4 w-4" />
          <span>{t.common.create}</span>
        </button>
      </div>

      {feedback.text && (
        <div
          className={`rounded-xl border p-3.5 text-sm ${
            feedback.type === 'error'
              ? 'border-red-500/35 bg-red-500/10 text-red-200'
              : 'border-emerald-500/35 bg-emerald-500/10 text-emerald-200'
          }`}
        >
          {feedback.text}
        </div>
      )}

      <div className="aurora-panel overflow-hidden rounded-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-start text-sm">
            <thead className="border-b border-white/10 bg-white/[0.03] text-xs uppercase text-[#A6C6BC]">
              <tr>
                <th className="px-5 py-3.5 text-start">{t.admin.table.title}</th>
                <th className="px-5 py-3.5 text-start">{t.admin.table.category}</th>
                <th className="px-5 py-3.5 text-start">{t.common.status}</th>
                <th className="px-5 py-3.5 text-end">{t.common.actions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {loading ? (
                <tr><td colSpan={4} className="px-5 py-8 text-center text-[#A6C6BC]">{t.common.loading}</td></tr>
              ) : services.length === 0 ? (
                <tr><td colSpan={4} className="px-5 py-8 text-center text-[#A6C6BC]">{t.common.noData}</td></tr>
              ) : (
                services.map((s) => (
                  <tr key={s.id} className="hover:bg-white/[0.02]">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-white">{pick(s, 'title')}</p>
                      <p className="text-xs text-[#7FA39A]" dir="ltr">/{s.slug}</p>
                    </td>
                    <td className="px-5 py-4 text-xs">
                      <span className={`rounded-full px-2.5 py-1 font-medium ${s.category === 'SOFTWARE' ? 'bg-[#53E09E]/20 text-[#B6F5DA]' : 'bg-[#53E09E]/20 text-[#8AEBC0]'}`}>
                        {s.category}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-xs">
                      <span className={`rounded-full px-2.5 py-1 font-medium ${s.published ? 'bg-emerald-500/15 text-emerald-300' : 'bg-white/10 text-[#A6C6BC]'}`}>
                        {s.published ? t.common.published : t.common.draft}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-end">
                      <div className="inline-flex items-center gap-2">
                        <button type="button" onClick={() => openEdit(s)} className="rounded-lg border border-white/10 p-2 text-[#D6EDE5] hover:border-[#53E09E]/50 hover:text-white" aria-label={t.common.edit}>
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button type="button" onClick={() => handleDelete(s.id)} className="rounded-lg border border-red-500/20 p-2 text-red-300 hover:bg-red-500/15" aria-label={t.common.delete}>
                          <Trash2 className="h-4 w-4" />
                        </button>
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
          <div className="aurora-panel max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-3xl p-6 sm:p-8">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <h2 className="text-xl font-bold text-white">{editingId ? t.common.edit : t.common.create} — {t.admin.services}</h2>
              <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg p-1.5 text-[#A6C6BC] hover:text-white">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-6 space-y-5">
              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#D6EDE5]">{t.admin.labels.slug}</label>
                  <input dir="ltr" required value={form.slug} onChange={(e) => setForm((p) => ({ ...p, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-') }))} className="aurora-input" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#D6EDE5]">{t.admin.labels.category}</label>
                  <select value={form.category} onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))} className="aurora-input">
                    <option value="SOFTWARE" className="bg-[#041A1B]">SOFTWARE</option>
                    <option value="ACCOUNTING" className="bg-[#041A1B]">ACCOUNTING</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#D6EDE5]">{t.admin.labels.icon}</label>
                  <select value={form.icon} onChange={(e) => setForm((p) => ({ ...p, icon: e.target.value }))} className="aurora-input">
                    {SERVICE_ICON_OPTIONS.map((ic) => <option key={ic} value={ic} className="bg-[#041A1B]">{ic}</option>)}
                  </select>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#D6EDE5]">Title (EN)</label>
                  <input required dir="ltr" value={form.titleEn} onChange={(e) => setForm((p) => ({ ...p, titleEn: e.target.value }))} className="aurora-input" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#D6EDE5]">Title (AR)</label>
                  <input required dir="rtl" value={form.titleAr} onChange={(e) => setForm((p) => ({ ...p, titleAr: e.target.value }))} className="aurora-input" />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#D6EDE5]">Summary (EN)</label>
                  <textarea rows={2} required dir="ltr" value={form.summaryEn} onChange={(e) => setForm((p) => ({ ...p, summaryEn: e.target.value }))} className="aurora-input" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#D6EDE5]">Summary (AR)</label>
                  <textarea rows={2} required dir="rtl" value={form.summaryAr} onChange={(e) => setForm((p) => ({ ...p, summaryAr: e.target.value }))} className="aurora-input" />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#D6EDE5]">Description (EN)</label>
                  <textarea rows={4} required dir="ltr" value={form.descriptionEn} onChange={(e) => setForm((p) => ({ ...p, descriptionEn: e.target.value }))} className="aurora-input" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#D6EDE5]">Description (AR)</label>
                  <textarea rows={4} required dir="rtl" value={form.descriptionAr} onChange={(e) => setForm((p) => ({ ...p, descriptionAr: e.target.value }))} className="aurora-input" />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#D6EDE5]">Features (EN — one per line)</label>
                  <textarea rows={3} dir="ltr" value={form.featuresEn} onChange={(e) => setForm((p) => ({ ...p, featuresEn: e.target.value }))} className="aurora-input" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#D6EDE5]">Features (AR — one per line)</label>
                  <textarea rows={3} dir="rtl" value={form.featuresAr} onChange={(e) => setForm((p) => ({ ...p, featuresAr: e.target.value }))} className="aurora-input" />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#D6EDE5]">Deliverables (EN — one per line)</label>
                  <textarea rows={3} dir="ltr" value={form.deliverablesEn} onChange={(e) => setForm((p) => ({ ...p, deliverablesEn: e.target.value }))} className="aurora-input" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#D6EDE5]">Deliverables (AR — one per line)</label>
                  <textarea rows={3} dir="rtl" value={form.deliverablesAr} onChange={(e) => setForm((p) => ({ ...p, deliverablesAr: e.target.value }))} className="aurora-input" />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-6">
                <label className="inline-flex items-center gap-2 text-sm text-[#EAF7F2]">
                  <input type="checkbox" checked={form.published} onChange={(e) => setForm((p) => ({ ...p, published: e.target.checked }))} />
                  <span>{t.common.published}</span>
                </label>
                <label className="inline-flex items-center gap-2 text-sm text-[#EAF7F2]">
                  <input type="checkbox" checked={form.featured} onChange={(e) => setForm((p) => ({ ...p, featured: e.target.checked }))} />
                  <span>{t.common.featured}</span>
                </label>
                <label className="inline-flex items-center gap-2 text-sm text-[#EAF7F2]">
                  <span>{t.admin.labels.sortOrder}</span>
                  <input type="number" min={0} value={form.sortOrder} onChange={(e) => setForm((p) => ({ ...p, sortOrder: e.target.value }))} className="aurora-input w-24 py-1.5" />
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
