import { useEffect, useState } from 'react';
import { Pencil, Plus, Trash2, Upload, X } from 'lucide-react';
import { apiRequest } from '../../api/client';
import { useLanguage } from '../../context/LanguageContext';
import { useSite } from '../../context/SiteContext';

const emptyForm = {
  slug: '',
  titleEn: '',
  titleAr: '',
  category: 'web-application',
  categoryLabelEn: 'Web Application',
  categoryLabelAr: 'تطبيق ويب',
  summaryEn: '',
  summaryAr: '',
  detailsEn: '',
  detailsAr: '',
  imageUrl: '',
  technologies: '',
  demoUrl: '',
  completedAt: '',
  featured: false,
  published: true,
  sortOrder: 0,
};

export function AdminProjectsPage() {
  const { t, pick } = useLanguage();
  const { refreshSite } = useSite();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  const load = async () => {
    setLoading(true);
    try {
      const res = await apiRequest('/api/admin/projects');
      setProjects(res.projects || []);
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

  const openEdit = (p) => {
    setEditingId(p.id);
    setForm({
      slug: p.slug,
      titleEn: p.titleEn,
      titleAr: p.titleAr,
      category: p.category,
      categoryLabelEn: p.categoryLabelEn,
      categoryLabelAr: p.categoryLabelAr,
      summaryEn: p.summaryEn,
      summaryAr: p.summaryAr,
      detailsEn: p.detailsEn,
      detailsAr: p.detailsAr,
      imageUrl: p.imageUrl || '',
      technologies: (p.technologies || []).join(', '),
      demoUrl: p.demoUrl || '',
      completedAt: p.completedAt ? p.completedAt.slice(0, 10) : '',
      featured: p.featured,
      published: p.published,
      sortOrder: p.sortOrder ?? 0,
    });
    setModalOpen(true);
  };

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('image', file);
      const res = await apiRequest('/api/admin/upload', { method: 'POST', body: fd });
      setForm((p) => ({ ...p, imageUrl: res.url }));
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFeedback({ type: '', text: '' });
    try {
      const payload = {
        ...form,
        technologies: form.technologies.split(',').map((s) => s.trim()).filter(Boolean),
        imageUrl: form.imageUrl.trim() || null,
        demoUrl: form.demoUrl.trim() || null,
        completedAt: form.completedAt || null,
        sortOrder: Number(form.sortOrder) || 0,
      };
      if (editingId) {
        await apiRequest(`/api/admin/projects/${editingId}`, { method: 'PUT', body: payload });
      } else {
        await apiRequest('/api/admin/projects', { method: 'POST', body: payload });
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
      await apiRequest(`/api/admin/projects/${id}`, { method: 'DELETE' });
      setFeedback({ type: 'success', text: t.admin.deletedSuccess });
      await Promise.all([load(), refreshSite()]);
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-white sm:text-3xl">{t.admin.projects}</h1>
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
            <thead className="border-b border-white/10 bg-white/[0.03] text-xs uppercase text-[#A6C6BC]">
              <tr>
                <th className="px-5 py-3.5 text-start">{t.admin.table.project}</th>
                <th className="px-5 py-3.5 text-start">{t.admin.table.category}</th>
                <th className="px-5 py-3.5 text-start">{t.common.status}</th>
                <th className="px-5 py-3.5 text-end">{t.common.actions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {loading ? (
                <tr><td colSpan={4} className="px-5 py-8 text-center text-[#A6C6BC]">{t.common.loading}</td></tr>
              ) : projects.length === 0 ? (
                <tr><td colSpan={4} className="px-5 py-8 text-center text-[#A6C6BC]">{t.common.noData}</td></tr>
              ) : (
                projects.map((p) => (
                  <tr key={p.id} className="hover:bg-white/[0.02]">
                    <td className="px-5 py-4">
                      <p className="font-semibold text-white">{pick(p, 'title')}</p>
                      <p className="text-xs text-[#7FA39A]" dir="ltr">/{p.slug}</p>
                    </td>
                    <td className="px-5 py-4 text-xs text-[#D6EDE5]">{pick(p, 'categoryLabel')}</td>
                    <td className="px-5 py-4 text-xs">
                      <span className={`rounded-full px-2.5 py-1 font-medium ${p.published ? 'bg-emerald-500/15 text-emerald-300' : 'bg-white/10 text-[#A6C6BC]'}`}>
                        {p.published ? t.common.published : t.common.draft}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-end">
                      <div className="inline-flex items-center gap-2">
                        <button type="button" onClick={() => openEdit(p)} className="rounded-lg border border-white/10 p-2 text-[#D6EDE5] hover:border-[#53E09E]/50 hover:text-white"><Pencil className="h-4 w-4" /></button>
                        <button type="button" onClick={() => handleDelete(p.id)} className="rounded-lg border border-red-500/20 p-2 text-red-300 hover:bg-red-500/15"><Trash2 className="h-4 w-4" /></button>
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
              <h2 className="text-xl font-bold text-white">{editingId ? t.common.edit : t.common.create} — {t.admin.projects}</h2>
              <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg p-1.5 text-[#A6C6BC] hover:text-white"><X className="h-5 w-5" /></button>
            </div>

            <form onSubmit={handleSubmit} className="mt-6 space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#D6EDE5]">{t.admin.labels.slug}</label>
                  <input dir="ltr" required value={form.slug} onChange={(e) => setForm((p) => ({ ...p, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-') }))} className="aurora-input" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#D6EDE5]">{t.admin.labels.categoryKey}</label>
                  <input dir="ltr" required value={form.category} onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))} className="aurora-input" />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#D6EDE5]">Category Label (EN)</label>
                  <input dir="ltr" required value={form.categoryLabelEn} onChange={(e) => setForm((p) => ({ ...p, categoryLabelEn: e.target.value }))} className="aurora-input" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#D6EDE5]">Category Label (AR)</label>
                  <input dir="rtl" required value={form.categoryLabelAr} onChange={(e) => setForm((p) => ({ ...p, categoryLabelAr: e.target.value }))} className="aurora-input" />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#D6EDE5]">Title (EN)</label>
                  <input dir="ltr" required value={form.titleEn} onChange={(e) => setForm((p) => ({ ...p, titleEn: e.target.value }))} className="aurora-input" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#D6EDE5]">Title (AR)</label>
                  <input dir="rtl" required value={form.titleAr} onChange={(e) => setForm((p) => ({ ...p, titleAr: e.target.value }))} className="aurora-input" />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#D6EDE5]">Summary (EN)</label>
                  <textarea rows={2} dir="ltr" required value={form.summaryEn} onChange={(e) => setForm((p) => ({ ...p, summaryEn: e.target.value }))} className="aurora-input" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#D6EDE5]">Summary (AR)</label>
                  <textarea rows={2} dir="rtl" required value={form.summaryAr} onChange={(e) => setForm((p) => ({ ...p, summaryAr: e.target.value }))} className="aurora-input" />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#D6EDE5]">Details (EN)</label>
                  <textarea rows={4} dir="ltr" required value={form.detailsEn} onChange={(e) => setForm((p) => ({ ...p, detailsEn: e.target.value }))} className="aurora-input" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#D6EDE5]">Details (AR)</label>
                  <textarea rows={4} dir="rtl" required value={form.detailsAr} onChange={(e) => setForm((p) => ({ ...p, detailsAr: e.target.value }))} className="aurora-input" />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#D6EDE5]">Technologies (comma-separated)</label>
                  <input dir="ltr" value={form.technologies} onChange={(e) => setForm((p) => ({ ...p, technologies: e.target.value }))} placeholder="React, Node.js, PostgreSQL" className="aurora-input" />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#D6EDE5]">External Demo URL ({t.common.optional})</label>
                  <input dir="ltr" type="url" value={form.demoUrl} onChange={(e) => setForm((p) => ({ ...p, demoUrl: e.target.value }))} placeholder="https://" className="aurora-input" />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#D6EDE5]">{t.admin.labels.projectImageUrl}</label>
                  <div className="flex gap-2">
                    <input dir="ltr" value={form.imageUrl} onChange={(e) => setForm((p) => ({ ...p, imageUrl: e.target.value }))} placeholder="/uploads/..." className="aurora-input" />
                    <label className="aurora-btn-secondary inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl px-3.5 text-xs font-semibold">
                      <Upload className="h-4 w-4" />
                      <span>{uploading ? t.admin.uploading : t.admin.uploadImage}</span>
                      <input type="file" accept="image/png,image/jpeg,image/webp" onChange={handleUpload} className="hidden" />
                    </label>
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#D6EDE5]">Completed Date ({t.common.optional})</label>
                  <input type="date" dir="ltr" value={form.completedAt} onChange={(e) => setForm((p) => ({ ...p, completedAt: e.target.value }))} className="aurora-input" />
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
