import { useEffect, useState } from 'react';
import { apiRequest } from '../api/client';
import { useLanguage } from '../context/LanguageContext';
import { CLIENT_SESSION_EVENT } from '../hooks/useClientSession';

const TOKEN_KEY = 'mmazone_client_token';

export function AccountPage() {
  const { t, lang } = useLanguage();
  const c = t.account;
  const [token, setToken] = useState(() => {
    try {
      return localStorage.getItem(TOKEN_KEY) || '';
    } catch {
      return '';
    }
  });
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [client, setClient] = useState(null);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function load(tk) {
    setLoading(true);
    setError('');
    try {
      const res = await apiRequest('/api/client/requests', { headers: { Authorization: `Bearer ${tk}` } });
      setClient(res.client || null);
      setRequests(Array.isArray(res.requests) ? res.requests : []);
    } catch (err) {
      setError(err.status === 401 ? c.sessionExpired : c.loadFailed);
      try {
        localStorage.removeItem(TOKEN_KEY);
      } catch {
        /* ignore */
      }
      setToken('');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (token) load(token);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  async function handleLogin(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await apiRequest('/api/client/login', {
        method: 'POST',
        body: { email: email.trim(), password },
      });
      try {
        localStorage.setItem(TOKEN_KEY, res.token);
      } catch {
        /* ignore */
      }
      setToken(res.token);
      setPassword('');
      window.dispatchEvent(new Event(CLIENT_SESSION_EVENT));
    } catch (err) {
      setError(err.status === 401 ? c.badCredentials : c.loginFailed);
    } finally {
      setLoading(false);
    }
  }

  function logout() {
    try {
      localStorage.removeItem(TOKEN_KEY);
    } catch {
      /* ignore */
    }
    setToken('');
    setClient(null);
    setRequests([]);
    window.dispatchEvent(new Event(CLIENT_SESSION_EVENT));
  }

  const statusLabel = (s) => (c.statuses && c.statuses[s]) || s;

  return (
    <div className="mx-auto max-w-4xl px-4 py-24 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-white">{c.title}</h1>
      <p className="mt-2 text-sm text-[#AEC8E6]">{c.subtitle}</p>

      {!token ? (
        <form onSubmit={handleLogin} className="aurora-panel mt-8 max-w-md rounded-2xl p-6">
          <label htmlFor="acc-email" className="mb-1.5 block text-sm font-medium text-[#EAF2FC]">{c.email}</label>
          <input
            id="acc-email"
            type="email"
            dir="ltr"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="aurora-input"
            required
          />
          <label htmlFor="acc-pass" className="mb-1.5 mt-4 block text-sm font-medium text-[#EAF2FC]">{c.password}</label>
          <input
            id="acc-pass"
            type="password"
            dir="ltr"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="aurora-input"
            required
          />
          {error && <p className="mt-3 text-xs text-red-300">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="aurora-btn-primary mt-5 w-full rounded-xl px-5 py-2.5 text-sm font-semibold disabled:opacity-60"
          >
            {loading ? c.signingIn : c.signIn}
          </button>
          <p className="mt-3 text-xs leading-relaxed text-[#86A8CF]">{c.noAccountHint}</p>
        </form>
      ) : (
        <div className="mt-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-[#DCE9F8]">
              {c.signedInAs} <span className="font-semibold text-white">{client?.name || client?.email || ''}</span>
            </p>
            <button
              type="button"
              onClick={logout}
              className="rounded-lg border border-white/10 px-3 py-1.5 text-xs font-semibold text-[#DCE9F8] hover:text-white"
            >
              {c.signOut}
            </button>
          </div>

          {error && <p className="mt-3 text-xs text-red-300">{error}</p>}

          {loading ? (
            <p className="mt-8 text-sm text-[#AEC8E6]">{t.common.loading}</p>
          ) : requests.length === 0 ? (
            <p className="mt-8 rounded-xl border border-white/10 bg-[#0D3058]/60 p-6 text-sm text-[#AEC8E6]">{c.empty}</p>
          ) : (
            <ul className="mt-6 space-y-3">
              {requests.map((r) => (
                <li key={r.id} className="rounded-xl border border-white/10 bg-[#0D3058]/60 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-semibold text-white">
                      {r.refNo ? <span className="me-2 font-mono text-xs text-[#8FC3FF]">#{String(r.refNo).padStart(4, '0')}</span> : null}
                      {r.serviceName}
                    </p>
                    <span className="rounded-full border border-[#007EFF]/30 bg-[#007EFF]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#8FC3FF]">
                      {statusLabel(r.clientStatus)}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[#86A8CF]">
                    {new Date(r.createdAt).toLocaleDateString(lang === 'ar' ? 'ar-EG' : 'en-GB', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                    })}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
