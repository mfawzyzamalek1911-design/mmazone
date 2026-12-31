import { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import { apiRequest } from '../../api/client';
import { useLanguage } from '../../context/LanguageContext';
import { useSite } from '../../context/SiteContext';

export function AdminContentPage() {
  const { t } = useLanguage();
  const { refreshSite } = useSite();
  const [blocks, setBlocks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const res = await apiRequest('/api/admin/content');
        setBlocks(res.blocks || []);
      } catch (err) {
        setFeedback({ type: 'error', text: err.message });
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const updateField = (key, field, value) => {
    setBlocks((prev) => prev.map((b) => (b.key === key ? { ...b, [field]: value } : b)));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFeedback({ type: '', text: '' });
    try {
      await apiRequest('/api/admin/content', {
        method: 'PUT',
        body: {
          blocks: blocks.map((b) => ({
            key: b.key,
            section: b.section,
            label: b.label,
            valueEn: b.valueEn,
            valueAr: b.valueAr,
          })),
        },
      });
      await refreshSite();
      setFeedback({ type: 'success', text: t.admin.savedSuccess });
    } catch (err) {
      setFeedback({ type: 'error', text: err.message });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-white sm:text-3xl">{t.admin.content}</h1>
        <button type="submit" disabled={saving || loading} className="aurora-btn-primary inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold disabled:opacity-60">
          <Save className="h-4 w-4" />
          <span>{saving ? t.common.saving : t.common.save}</span>
        </button>
      </div>

      {feedback.text && (
        <div className={`rounded-xl border p-3.5 text-sm ${feedback.type === 'error' ? 'border-red-500/35 bg-red-500/10 text-red-200' : 'border-emerald-500/35 bg-emerald-500/10 text-emerald-200'}`}>
          {feedback.text}
        </div>
      )}

      {loading ? (
        <div className="aurora-panel h-64 animate-pulse rounded-2xl" />
      ) : (
        <div className="space-y-4">
          {blocks.map((block) => (
            <div key={block.key} className="aurora-panel rounded-2xl p-6">
              <div className="mb-4 flex items-center justify-between gap-3">
                <div>
                  <h2 className="text-sm font-bold text-white">{block.label}</h2>
                  <p className="font-mono text-[11px] text-[#5EEAD4]">{block.key}</p>
                </div>
                <span className="rounded-full bg-white/[0.06] px-2.5 py-0.5 text-[11px] uppercase text-[#A7B4D1]">
                  {block.section}
                </span>
              </div>

              <div className="grid gap-4 lg:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#D5DEF0]">English (LTR)</label>
                  <textarea
                    rows={3}
                    dir="ltr"
                    value={block.valueEn}
                    onChange={(e) => updateField(block.key, 'valueEn', e.target.value)}
                    className="aurora-input"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#D5DEF0]">العربية (RTL)</label>
                  <textarea
                    rows={3}
                    dir="rtl"
                    value={block.valueAr}
                    onChange={(e) => updateField(block.key, 'valueAr', e.target.value)}
                    className="aurora-input"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </form>
  );
}
