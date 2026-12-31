import { useEffect, useState } from 'react';
import { Pencil, Plus, Trash2, Upload, X } from 'lucide-react';
import { apiRequest } from '../../api/client';
import { useLanguage } from '../../context/LanguageContext';

const emptyForm = {
  nameEn: '',
  nameAr: '',
  roleEn: '',
  roleAr: '',
  bioEn: '',
  bioAr: '',
  imageUrl: '',
  email: '',
  linkedinUrl: '',
  department: '',
  published: true,
  sortOrder: 0,
};

export function AdminTeamPage() {
  const { t, pick } = useLanguage();
  const [members, setMembers] = useState([]);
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
      const res = await apiRequest('/api/admin/team');
      setMembers(res.members || []);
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

  const openEdit = (m) => {
    setEditingId(m.id);
    setForm({
      nameEn: m.nameEn,
      nameAr: m.nameAr,
      roleEn: m.roleEn,
      roleAr: m.roleAr,
      bioEn: m.bioEn || '',
      bioAr: m.bioAr || '',
      imageUrl: m.imageUrl || '',
      email: m.email || '',
      linkedinUrl: m.linkedinUrl || '',
      department: m.department || '',
      published: m.published,
      sortOrder: m.sortOrder ?? 0,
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
        bioEn: form.bioEn || null,
        bioAr: form.bioAr || null,
        imageUrl: form.imageUrl || null,
        email: form.email || null,
        linkedinUrl: form.linkedinUrl || null,
        department: form.department || null,
        sortOrder: Number(form.sortOrder) || 0,
      };
      if (editingId) {
        await apiRequest(`/api/admin/team/${editingId}`, { method: 'PUT', body: payload });
      } else {
        await apiRequest('/api/admin/team', { method: 'POST', body: payload });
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
    await apiRequest(`/api/admin/team/${id}`, { method: 'DELETE' });
    await load();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-white sm:text-3xl">{t.admin.team}</h1>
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
            <thead className="border-b border-white/10 bg-white/[0.03] text-xs uppercase text-[#A7B4D1]">
              <tr>
                <th className="px-5 py-3.5 text-start">{t.admin.table.name}</th>
                <th className="px-5 py-3.5 text-start">{t.admin.table.role}</th>
                <th className="px-5 py-3.5 text-start">{t.common.status}</th>
                <th className="px-5 py-3.5 text-end">{t.common.actions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {loading ? (
                <tr><td colSpan={4} className="px-5 py-8 text-center text-[#A7B4D1]">{t.common.loading}</td></tr>
              ) : members.length === 0 ? (
                <tr><td colSpan={4} className="px-5 py-8 text-center text-[#A7B4D1]">{t.common.noData}</td></tr>
              ) : (
                members.map((m) => (
                  <tr key={m.id} className="hover:bg-white/[0.02]">
                    <td className="px-5 py-4 font-semibold text-white">{pick(m, 'name')}</td>
                    <td className="px-5 py-4 text-xs text-[#5B8CFF]">{pick(m, 'role')}</td>
                    <td className="px-5 py-4 text-xs">
                      <span className={`rounded-full px-2.5 py-1 font-medium ${m.published ? 'bg-emerald-500/15 text-emerald-300' : 'bg-white/10 text-[#A7B4D1]'}`}>
                        {m.published ? t.common.published : t.common.draft}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-end">
                      <div className="inline-flex items-center gap-2">
                        <button type="button" onClick={() => openEdit(m)} className="rounded-lg border border-white/10 p-2 text-[#D5DEF0] hover:border-[#2F6BFF]/50 hover:text-white"><Pencil className="h-4 w-4" /></button>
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

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="aurora-panel max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl p-6 sm:p-8">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <h2 className="text-xl font-bold text-white">{editingId ? t.common.edit : t.common.create} — {t.admin.team}</h2>
              <button type="button" onClick={() => setModalOpen(false)} className="rounded-lg p-1.5 text-[#A7B4D1] hover:text-white"><X className="h-5 w-5" /></button>
            </div>

            <form onSubmit={handleSubmit} className="mt-6 space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div><label className="mb-1 block text-xs text-[#D5DEF0]">Name (EN)</label><input required dir="ltr" value={form.nameEn} onChange={(e) => setForm((p) => ({ ...p, nameEn: e.target.value }))} className="aurora-input" /></div>
                <div><label className="mb-1 block text-xs text-[#D5DEF0]">Name (AR)</label><input required dir="rtl" value={form.nameAr} onChange={(e) => setForm((p) => ({ ...p, nameAr: e.target.value }))} className="aurora-input" /></div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div><label className="mb-1 block text-xs text-[#D5DEF0]">Role (EN)</label><input required dir="ltr" value={form.roleEn} onChange={(e) => setForm((p) => ({ ...p, roleEn: e.target.value }))} className="aurora-input" /></div>
                <div><label className="mb-1 block text-xs text-[#D5DEF0]">Role (AR)</label><input required dir="rtl" value={form.roleAr} onChange={(e) => setForm((p) => ({ ...p, roleAr: e.target.value }))} className="aurora-input" /></div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div><label className="mb-1 block text-xs text-[#D5DEF0]">Bio (EN)</label><textarea rows={3} dir="ltr" value={form.bioEn} onChange={(e) => setForm((p) => ({ ...p, bioEn: e.target.value }))} className="aurora-input" /></div>
                <div><label className="mb-1 block text-xs text-[#D5DEF0]">Bio (AR)</label><textarea rows={3} dir="rtl" value={form.bioAr} onChange={(e) => setForm((p) => ({ ...p, bioAr: e.target.value }))} className="aurora-input" /></div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div><label className="mb-1 block text-xs text-[#D5DEF0]">{t.admin.labels.email}</label><input type="email" dir="ltr" value={form.email} onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))} className="aurora-input" /></div>
                <div><label className="mb-1 block text-xs text-[#D5DEF0]">{t.admin.labels.linkedinUrl}</label><input type="url" dir="ltr" value={form.linkedinUrl} onChange={(e) => setForm((p) => ({ ...p, linkedinUrl: e.target.value }))} className="aurora-input" /></div>
              </div>
              <div>
                <label className="mb-1 block text-xs text-[#D5DEF0]">{t.admin.labels.photoUrl}</label>
                <div className="flex gap-2">
                  <input dir="ltr" value={form.imageUrl} onChange={(e) => setForm((p) => ({ ...p, imageUrl: e.target.value }))} className="aurora-input" />
                  <label className="aurora-btn-secondary inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl px-3.5 text-xs font-semibold">
                    <Upload className="h-4 w-4" />
                    <span>{uploading ? t.admin.uploading : t.admin.uploadImage}</span>
                    <input type="file" accept="image/png,image/jpeg,image/webp" onChange={handleUpload} className="hidden" />
                  </label>
                </div>
              </div>
              <label className="inline-flex items-center gap-2 text-sm text-[#EAF0FA]">
                <input type="checkbox" checked={form.published} onChange={(e) => setForm((p) => ({ ...p, published: e.target.checked }))} />
                <span>{t.common.published}</span>
              </label>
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
