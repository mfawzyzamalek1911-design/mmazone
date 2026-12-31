import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowLeft, ArrowRight, Globe, Lock } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { AuroraBackground } from '../../components/ui/AuroraBackground';
import { MmaZoneLogo } from '../../components/ui/MmaZoneLogo';
import { SeoHead } from '../../components/ui/SeoHead';

export function AdminLoginPage() {
  const { login, isAuthenticated, loading } = useAuth();
  const { isRTL, t, toggleLang } = useLanguage();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!loading && isAuthenticated) {
    return <Navigate to="/admin" replace />;
  }

  const BackArrow = isRTL ? ArrowRight : ArrowLeft;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(email.trim(), password);
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err.message || 'Sign in failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center px-4 py-12">
      <SeoHead title={t.admin.loginTitle} />
      <AuroraBackground intensity="subtle" />

      <div className="mb-6 flex w-full max-w-md items-center justify-between">
        <Link to="/" className="inline-flex items-center gap-2 text-sm text-[#A7B4D1] hover:text-white">
          <BackArrow className="h-4 w-4" />
          <span>{t.admin.backToSite}</span>
        </Link>
        <button
          type="button"
          onClick={toggleLang}
          className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.04] px-3 py-1.5 text-xs font-semibold text-[#EAF0FA] hover:border-[#00C8B4]/50"
        >
          <Globe className="h-3.5 w-3.5 text-[#2DD4BF]" />
          <span>{t.nav.switchLang}</span>
        </button>
      </div>

      <div className="aurora-panel w-full max-w-md rounded-3xl p-8 sm:p-10">
        <div className="flex flex-col items-center text-center">
          <MmaZoneLogo />
          <h1 className="mt-6 text-2xl font-bold text-white">{t.admin.loginTitle}</h1>
          <p className="mt-2 text-sm leading-relaxed text-[#A7B4D1]">{t.admin.loginSubtitle}</p>
        </div>

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          {error && (
            <div className="flex items-start gap-2.5 rounded-xl border border-red-500/35 bg-red-500/10 p-3.5 text-sm text-red-200" role="alert">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
              <span>{error}</span>
            </div>
          )}

          <div>
            <label htmlFor="admin-email" className="mb-1.5 block text-sm font-medium text-[#EAF0FA]">
              {t.admin.email}
            </label>
            <input
              id="admin-email"
              type="email"
              dir="ltr"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@mmazone.local"
              className="aurora-input"
            />
          </div>

          <div>
            <label htmlFor="admin-password" className="mb-1.5 block text-sm font-medium text-[#EAF0FA]">
              {t.admin.password}
            </label>
            <input
              id="admin-password"
              type="password"
              dir="ltr"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="aurora-input"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="aurora-btn-primary inline-flex w-full items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold disabled:opacity-60"
          >
            <Lock className="h-4 w-4" />
            <span>{submitting ? t.admin.signingIn : t.admin.signIn}</span>
          </button>
        </form>
      </div>
    </div>
  );
}
