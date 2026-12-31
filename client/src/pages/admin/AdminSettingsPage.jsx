import { useEffect, useState } from 'react';
import { Lock, Save } from 'lucide-react';
import { apiRequest } from '../../api/client';
import { useLanguage } from '../../context/LanguageContext';
import { useSite } from '../../context/SiteContext';

export function AdminSettingsPage() {
  const { t } = useLanguage();
  const { refreshSite } = useSite();
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  const [pwdForm, setPwdForm] = useState({ currentPassword: '', newPassword: '' });
  const [pwdFeedback, setPwdFeedback] = useState({ type: '', text: '' });

  useEffect(() => {
    async function load() {
      try {
        const res = await apiRequest('/api/admin/settings');
        setForm(res.settings);
      } catch (err) {
        setFeedback({ type: 'error', text: err.message });
      }
    }
    load();
  }, []);

  const set = (key, value) => setForm((p) => ({ ...p, [key]: value }));

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFeedback({ type: '', text: '' });
    try {
      await apiRequest('/api/admin/settings', { method: 'PUT', body: form });
      await refreshSite();
      setFeedback({ type: 'success', text: t.admin.savedSuccess });
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPwdFeedback({ type: '', text: '' });
    try {
      await apiRequest('/api/auth/password', { method: 'PATCH', body: pwdForm });
      setPwdForm({ currentPassword: '', newPassword: '' });
      setPwdFeedback({ type: 'success', text: t.admin.savedSuccess });
    } catch (err) {
      setPwdFeedback({ type: 'error', text: err.message });
    }
  };

  if (!form) {
    return <div className="aurora-panel h-72 animate-pulse rounded-2xl" />;
  }

  return (
    <div className="space-y-8">
      <form onSubmit={handleSave} className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-2xl font-bold text-white sm:text-3xl">{t.admin.settings}</h1>
          <button type="submit" disabled={saving} className="aurora-btn-primary inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold disabled:opacity-60">
            <Save className="h-4 w-4" />
            <span>{saving ? t.common.saving : t.common.save}</span>
          </button>
        </div>

        {feedback.text && (
          <div className={`rounded-xl border p-3.5 text-sm ${feedback.type === 'error' ? 'border-red-500/35 bg-red-500/10 text-red-200' : 'border-emerald-500/35 bg-emerald-500/10 text-emerald-200'}`}>
            {feedback.text}
          </div>
        )}

        <div className="aurora-panel space-y-5 rounded-2xl p-6">
          <h2 className="text-lg font-bold text-white">{t.admin.labels.brandIdentity}</h2>
          <div className="grid gap-4 sm:grid-cols-3">
            <div><label className="mb-1 block text-xs text-[#D6EDE5]">{t.admin.labels.companyName}</label><input required value={form.companyName || ''} onChange={(e) => set('companyName', e.target.value)} className="aurora-input" /></div>
            <div><label className="mb-1 block text-xs text-[#D6EDE5]">Tagline (EN)</label><input dir="ltr" required value={form.taglineEn || ''} onChange={(e) => set('taglineEn', e.target.value)} className="aurora-input" /></div>
            <div><label className="mb-1 block text-xs text-[#D6EDE5]">Tagline (AR)</label><input dir="rtl" required value={form.taglineAr || ''} onChange={(e) => set('taglineAr', e.target.value)} className="aurora-input" /></div>
          </div>
        </div>

        <div className="aurora-panel space-y-5 rounded-2xl p-6">
          <h2 className="text-lg font-bold text-white">{t.admin.labels.contactDetails}</h2>
          <div className="grid gap-4 sm:grid-cols-3">
            <div><label className="mb-1 block text-xs text-[#D6EDE5]">{t.admin.labels.email}</label><input type="email" dir="ltr" value={form.email || ''} onChange={(e) => set('email', e.target.value)} className="aurora-input" /></div>
            <div><label className="mb-1 block text-xs text-[#D6EDE5]">{t.admin.labels.phone}</label><input dir="ltr" value={form.phone || ''} onChange={(e) => set('phone', e.target.value)} className="aurora-input" /></div>
            <div><label className="mb-1 block text-xs text-[#D6EDE5]">{t.admin.labels.whatsapp}</label><input dir="ltr" value={form.whatsapp || ''} onChange={(e) => set('whatsapp', e.target.value)} className="aurora-input" /></div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label className="mb-1 block text-xs text-[#D6EDE5]">Address (EN)</label><input dir="ltr" value={form.addressEn || ''} onChange={(e) => set('addressEn', e.target.value)} className="aurora-input" /></div>
            <div><label className="mb-1 block text-xs text-[#D6EDE5]">Address (AR)</label><input dir="rtl" value={form.addressAr || ''} onChange={(e) => set('addressAr', e.target.value)} className="aurora-input" /></div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label className="mb-1 block text-xs text-[#D6EDE5]">Working Hours (EN)</label><input dir="ltr" value={form.workingHoursEn || ''} onChange={(e) => set('workingHoursEn', e.target.value)} className="aurora-input" /></div>
            <div><label className="mb-1 block text-xs text-[#D6EDE5]">Working Hours (AR)</label><input dir="rtl" value={form.workingHoursAr || ''} onChange={(e) => set('workingHoursAr', e.target.value)} className="aurora-input" /></div>
          </div>
        </div>

        <div className="aurora-panel space-y-5 rounded-2xl p-6">
          <div>
            <h2 className="text-lg font-bold text-white">Verified Company Statistics (Optional)</h2>
            <p className="mt-1 text-xs text-[#A6C6BC]">Leave blank to display only live database counts on the homepage.</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div><label className="mb-1 block text-xs text-[#D6EDE5]">{t.admin.labels.yearsExperience}</label><input value={form.yearsExperience || ''} onChange={(e) => set('yearsExperience', e.target.value)} className="aurora-input" /></div>
            <div><label className="mb-1 block text-xs text-[#D6EDE5]">{t.admin.labels.organizationsServed}</label><input value={form.clientsServed || ''} onChange={(e) => set('clientsServed', e.target.value)} className="aurora-input" /></div>
            <div><label className="mb-1 block text-xs text-[#D6EDE5]">{t.admin.labels.projectsDelivered}</label><input value={form.projectsDelivered || ''} onChange={(e) => set('projectsDelivered', e.target.value)} className="aurora-input" /></div>
            <div><label className="mb-1 block text-xs text-[#D6EDE5]">{t.admin.labels.responseTimeTarget}</label><input value={form.responseTimeTarget || ''} onChange={(e) => set('responseTimeTarget', e.target.value)} className="aurora-input" /></div>
          </div>
        </div>

        <div className="aurora-panel space-y-5 rounded-2xl p-6">
          <h2 className="text-lg font-bold text-white">{t.admin.labels.seoDefaults}</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label className="mb-1 block text-xs text-[#D6EDE5]">SEO Title (EN)</label><input dir="ltr" required value={form.seoTitleEn || ''} onChange={(e) => set('seoTitleEn', e.target.value)} className="aurora-input" /></div>
            <div><label className="mb-1 block text-xs text-[#D6EDE5]">SEO Title (AR)</label><input dir="rtl" required value={form.seoTitleAr || ''} onChange={(e) => set('seoTitleAr', e.target.value)} className="aurora-input" /></div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label className="mb-1 block text-xs text-[#D6EDE5]">SEO Description (EN)</label><textarea rows={2} dir="ltr" required value={form.seoDescriptionEn || ''} onChange={(e) => set('seoDescriptionEn', e.target.value)} className="aurora-input" /></div>
            <div><label className="mb-1 block text-xs text-[#D6EDE5]">SEO Description (AR)</label><textarea rows={2} dir="rtl" required value={form.seoDescriptionAr || ''} onChange={(e) => set('seoDescriptionAr', e.target.value)} className="aurora-input" /></div>
          </div>
        </div>
      </form>

      <form onSubmit={handlePasswordChange} className="aurora-panel space-y-5 rounded-2xl p-6">
        <div className="flex items-center gap-2.5">
          <Lock className="h-5 w-5 text-[#34D399]" />
          <h2 className="text-lg font-bold text-white">{t.admin.security}</h2>
        </div>

        {pwdFeedback.text && (
          <div className={`rounded-xl border p-3 text-sm ${pwdFeedback.type === 'error' ? 'border-red-500/35 bg-red-500/10 text-red-200' : 'border-emerald-500/35 bg-emerald-500/10 text-emerald-200'}`}>
            {pwdFeedback.text}
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <div><label className="mb-1 block text-xs text-[#D6EDE5]">{t.admin.labels.currentPassword}</label><input type="password" dir="ltr" required value={pwdForm.currentPassword} onChange={(e) => setPwdForm((p) => ({ ...p, currentPassword: e.target.value }))} className="aurora-input" /></div>
          <div><label className="mb-1 block text-xs text-[#D6EDE5]">New Password (min 8 chars)</label><input type="password" dir="ltr" required minLength={8} value={pwdForm.newPassword} onChange={(e) => setPwdForm((p) => ({ ...p, newPassword: e.target.value }))} className="aurora-input" /></div>
        </div>
        <button type="submit" className="aurora-btn-secondary rounded-xl px-5 py-2.5 text-sm font-semibold">
          Update Password
        </button>
      </form>
    </div>
  );
}
