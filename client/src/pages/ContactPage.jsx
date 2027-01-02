import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  Send,
} from 'lucide-react';
import { WhatsAppIcon } from '../components/ui/WhatsAppIcon';
import { apiRequest } from '../api/client';
import { useLanguage } from '../context/LanguageContext';
import { useSite } from '../context/SiteContext';
import { SeoHead } from '../components/ui/SeoHead';
import { FadeInSection } from '../components/ui/MotionPrimitives';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^[+\d\s()-]{7,30}$/;

export function ContactPage() {
  const { lang, pick, t } = useLanguage();
  const { services, settings } = useSite();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialTab = searchParams.get('tab') === 'message' ? 'message' : 'request';
  const preselectedSlug = searchParams.get('service') || '';
  const [tab, setTab] = useState(initialTab);

  // Service Request state
  const [reqForm, setReqForm] = useState({
    customerName: '',
    phone: '',
    email: '',
    serviceSlug: preselectedSlug,
    description: '',
    budget: '',
    password: '',
    preferredMethod: 'EMAIL',
  });
  const [reqErrors, setReqErrors] = useState({});
  const [reqSubmitting, setReqSubmitting] = useState(false);
  const [reqServerError, setReqServerError] = useState('');
  const [reqSuccess, setReqSuccess] = useState(null);

  // Contact Message state
  const [msgForm, setMsgForm] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
  });
  const [msgErrors, setMsgErrors] = useState({});
  const [msgSubmitting, setMsgSubmitting] = useState(false);
  const [msgServerError, setMsgServerError] = useState('');
  const [msgSuccess, setMsgSuccess] = useState(false);

  useEffect(() => {
    const paramTab = searchParams.get('tab');
    if (paramTab === 'message' || paramTab === 'request') {
      setTab(paramTab);
    }
    const slug = searchParams.get('service');
    if (slug) {
      setReqForm((prev) => ({ ...prev, serviceSlug: slug }));
    }
  }, [searchParams]);

  const handleTabChange = (nextTab) => {
    setTab(nextTab);
    const params = new URLSearchParams(searchParams);
    params.set('tab', nextTab);
    setSearchParams(params, { replace: true });
  };

  const validateRequest = () => {
    const errors = {};
    if (reqForm.customerName.trim().length < 2) errors.customerName = t.contactPage.validation.nameRequired;
    if (!PHONE_RE.test(reqForm.phone.trim())) errors.phone = t.contactPage.validation.phoneRequired;
    if (!EMAIL_RE.test(reqForm.email.trim())) errors.email = t.contactPage.validation.emailInvalid;
    if (!reqForm.serviceSlug) errors.serviceSlug = t.contactPage.validation.serviceRequired;
    if (reqForm.description.trim().length < 15) errors.description = t.contactPage.validation.descriptionShort;
    setReqErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const submitRequest = async (e) => {
    e.preventDefault();
    setReqServerError('');
    if (!validateRequest()) return;

    const selectedService = services.find((s) => s.slug === reqForm.serviceSlug);
    setReqSubmitting(true);
    try {
      const res = await apiRequest('/api/public/service-requests', {
        method: 'POST',
        body: {
          customerName: reqForm.customerName.trim(),
          phone: reqForm.phone.trim(),
          email: reqForm.email.trim(),
          serviceId: selectedService && !String(selectedService.id).startsWith('core-') ? selectedService.id : null,
          serviceName: selectedService ? selectedService.titleEn : reqForm.serviceSlug,
          description: reqForm.description.trim(),
          budget: reqForm.budget.trim() || null,
          preferredMethod: reqForm.preferredMethod,
          password: reqForm.password ? reqForm.password : undefined,
        },
      });
      if (res.clientToken) {
        try {
          localStorage.setItem('mmazone_client_token', res.clientToken);
          window.dispatchEvent(new Event('mmazone-client-session'));
        } catch {
          /* storage unavailable: the account still exists, they can log in */
        }
      }
      setReqSuccess({ ...res.request, routedTo: res.routedTo || null, clientToken: res.clientToken || null, client: res.client || null });
      setReqForm({
        customerName: '',
        phone: '',
        email: '',
        serviceSlug: '',
        description: '',
        budget: '',
        password: '',
        preferredMethod: 'EMAIL',
      });
    } catch (err) {
      if (err && (err.code === 'ACCOUNT_EXISTS' || String(err.message || '').includes('ACCOUNT_EXISTS'))) {
        setReqErrors({ form: t.contactPage.requestForm.accountExists });
        setReqSubmitting(false);
        return;
      }
      setReqServerError(err.message || t.contactPage.validation.serverError);
    } finally {
      setReqSubmitting(false);
    }
  };

  const validateMessage = () => {
    const errors = {};
    if (msgForm.name.trim().length < 2) errors.name = t.contactPage.validation.nameRequired;
    if (!EMAIL_RE.test(msgForm.email.trim())) errors.email = t.contactPage.validation.emailInvalid;
    if (msgForm.subject.trim().length < 3) errors.subject = t.contactPage.validation.subjectRequired;
    if (msgForm.message.trim().length < 10) errors.message = t.contactPage.validation.messageShort;
    setMsgErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const submitMessage = async (e) => {
    e.preventDefault();
    setMsgServerError('');
    if (!validateMessage()) return;

    setMsgSubmitting(true);
    try {
      await apiRequest('/api/public/contact', {
        method: 'POST',
        body: {
          name: msgForm.name.trim(),
          email: msgForm.email.trim(),
          phone: msgForm.phone.trim() || null,
          subject: msgForm.subject.trim(),
          message: msgForm.message.trim(),
        },
      });
      setMsgSuccess(true);
      setMsgForm({ name: '', email: '', phone: '', subject: '', message: '' });
    } catch (err) {
      setMsgServerError(err.message || t.contactPage.validation.serverError);
    } finally {
      setMsgSubmitting(false);
    }
  };

  const softwareServices = services.filter((s) => s.category === 'SOFTWARE');
  const accountingServices = services.filter((s) => s.category === 'ACCOUNTING');
  const address = lang === 'ar' ? settings?.addressAr : settings?.addressEn;
  const workingHours = lang === 'ar' ? settings?.workingHoursAr : settings?.workingHoursEn;
  const contacts = Array.isArray(settings?.contacts) ? settings.contacts : [];

  return (
    <>
      <SeoHead title={t.nav.contact} description={t.contactPage.subtitle} />

      <section className="pb-16 pt-14 sm:pt-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <FadeInSection className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#007EFF]/30 bg-[#007EFF]/10 px-3.5 py-1 text-xs font-semibold text-[#8FC3FF]">
              <MessageSquare className="h-3.5 w-3.5" />
              <span>{t.contactPage.badge}</span>
            </span>
            <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
              <span className="aurora-gradient-text">{t.contactPage.title}</span>
            </h1>
            <p className="mt-5 text-base leading-relaxed text-[#AEC8E6] sm:text-lg">
              {t.contactPage.subtitle}
            </p>
          </FadeInSection>

          <div className="mt-12 grid gap-8 lg:grid-cols-12">
            {/* Form Column */}
            <div className="lg:col-span-8">
              <div className="mb-6 inline-flex rounded-2xl border border-white/10 bg-[#123C6B]/80 p-1.5 backdrop-blur-md">
                {[
                  { id: 'request', label: t.contactPage.tabRequest },
                  { id: 'message', label: t.contactPage.tabMessage },
                ].map((item) => {
                  const active = tab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleTabChange(item.id)}
                      className={`relative rounded-xl px-5 py-2.5 text-sm font-semibold transition-colors focus-ring ${
                        active ? 'text-[#04182F]' : 'text-[#AEC8E6] hover:text-white'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="contactTabPill"
                          transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                          className="absolute inset-0 rounded-xl bg-gradient-to-r from-[#007EFF] to-[#007EFF] shadow-glow"
                        />
                      )}
                      <span className="relative z-10">{item.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="aurora-panel rounded-3xl p-6 sm:p-10">
                {tab === 'request' ? (
                  reqSuccess ? (
                    <div className="flex flex-col items-center py-8 text-center">
                      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-400">
                        <CheckCircle2 className="h-8 w-8" />
                      </div>
                      <h2 className="mt-5 text-2xl font-bold text-white">{t.contactPage.requestForm.successTitle}</h2>
                      <p className="mt-2.5 max-w-md text-sm leading-relaxed text-[#AEC8E6]">
                        {t.contactPage.requestForm.successDesc}
                      </p>
                      <div className="mt-5 rounded-xl border border-white/10 bg-[#0D3058]/70 px-4 py-2.5 text-xs text-[#DCE9F8]">
                        <span className="text-[#AEC8E6]">{t.contactPage.requestForm.referenceLabel}: </span>
                        <span className="font-mono font-semibold text-[#8FC3FF]">{reqSuccess.refNo ? `#${String(reqSuccess.refNo).padStart(4, '0')}` : reqSuccess.id}</span>
                      </div>
                      {reqSuccess.customerAck?.sent && (
                        <p className="mt-3 max-w-md text-xs leading-relaxed text-[#8FC3FF]">
                          {t.contactPage.requestForm.ackSent}
                        </p>
                      )}
                      {reqSuccess.clientToken || reqSuccess.client ? (
                        <a
                          href="/account"
                          className="mt-5 inline-flex rounded-xl border border-[#007EFF]/40 bg-[#007EFF]/15 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#007EFF]/25"
                        >
                          {t.contactPage.requestForm.accountLink}
                        </a>
                      ) : null}
                      <button
                        type="button"
                        onClick={() => setReqSuccess(null)}
                        className="aurora-btn-secondary mt-7 rounded-xl px-6 py-2.5 text-sm font-semibold focus-ring"
                      >
                        {t.contactPage.requestForm.submitAnother}
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={submitRequest} noValidate className="space-y-6">
                      <div>
                        <h2 className="text-2xl font-bold text-white">{t.contactPage.requestForm.title}</h2>
                        <p className="mt-1.5 text-sm text-[#AEC8E6]">{t.contactPage.requestForm.subtitle}</p>
                      </div>

                      {reqServerError && (
                        <div className="flex items-start gap-3 rounded-xl border border-red-500/35 bg-red-500/10 p-4 text-sm text-red-200" role="alert">
                          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-400" />
                          <span>{reqServerError}</span>
                        </div>
                      )}

                      <div className="grid gap-5 sm:grid-cols-2">
                        <div>
                          <label htmlFor="req-name" className="mb-1.5 block text-sm font-medium text-[#EAF2FC]">
                            {t.contactPage.requestForm.customerName} <span className="text-[#8FC3FF]">*</span>
                          </label>
                          <input
                            id="req-name"
                            type="text"
                            value={reqForm.customerName}
                            onChange={(e) => setReqForm((p) => ({ ...p, customerName: e.target.value }))}
                            placeholder={t.contactPage.requestForm.customerNamePlaceholder}
                            className="aurora-input"
                          />
                          {reqErrors.customerName && (
                            <p className="mt-1.5 text-xs text-red-300">{reqErrors.customerName}</p>
                          )}
                        </div>

                        <div>
                          <label htmlFor="req-phone" className="mb-1.5 block text-sm font-medium text-[#EAF2FC]">
                            {t.contactPage.requestForm.phone} <span className="text-[#8FC3FF]">*</span>
                          </label>
                          <input
                            id="req-phone"
                            type="tel"
                            dir="ltr"
                            value={reqForm.phone}
                            onChange={(e) => setReqForm((p) => ({ ...p, phone: e.target.value }))}
                            placeholder={t.contactPage.requestForm.phonePlaceholder}
                            className="aurora-input"
                          />
                          {reqErrors.phone && <p className="mt-1.5 text-xs text-red-300">{reqErrors.phone}</p>}
                        </div>
                      </div>

                      <div className="grid gap-5 sm:grid-cols-2">
                        <div>
                          <label htmlFor="req-email" className="mb-1.5 block text-sm font-medium text-[#EAF2FC]">
                            {t.contactPage.requestForm.email} <span className="text-[#8FC3FF]">*</span>
                          </label>
                          <input
                            id="req-email"
                            type="email"
                            dir="ltr"
                            value={reqForm.email}
                            onChange={(e) => setReqForm((p) => ({ ...p, email: e.target.value }))}
                            placeholder={t.contactPage.requestForm.emailPlaceholder}
                            className="aurora-input"
                          />
                          {reqErrors.email && <p className="mt-1.5 text-xs text-red-300">{reqErrors.email}</p>}
                        </div>

                        <div>
                          <label htmlFor="req-service" className="mb-1.5 block text-sm font-medium text-[#EAF2FC]">
                            {t.contactPage.requestForm.service} <span className="text-[#8FC3FF]">*</span>
                          </label>
                          <select
                            id="req-service"
                            value={reqForm.serviceSlug}
                            onChange={(e) => setReqForm((p) => ({ ...p, serviceSlug: e.target.value }))}
                            className="aurora-input"
                          >
                            <option value="" className="bg-[#0D3058]">
                              {t.contactPage.requestForm.servicePlaceholder}
                            </option>
                            <optgroup label={t.nav.software} className="bg-[#0D3058] text-[#B3D6FF]">
                              {softwareServices.map((s) => (
                                <option key={s.slug} value={s.slug} className="bg-[#0D3058] text-white">
                                  {pick(s, 'title')}
                                </option>
                              ))}
                            </optgroup>
                            <optgroup label={t.nav.accounting} className="bg-[#0D3058] text-[#8FC3FF]">
                              {accountingServices.map((s) => (
                                <option key={s.slug} value={s.slug} className="bg-[#0D3058] text-white">
                                  {pick(s, 'title')}
                                </option>
                              ))}
                            </optgroup>
                          </select>
                          {reqErrors.serviceSlug && (
                            <p className="mt-1.5 text-xs text-red-300">{reqErrors.serviceSlug}</p>
                          )}
                        </div>
                      </div>

                      <div>
                        <label htmlFor="req-desc" className="mb-1.5 block text-sm font-medium text-[#EAF2FC]">
                          {t.contactPage.requestForm.description} <span className="text-[#8FC3FF]">*</span>
                        </label>
                        <textarea
                          id="req-desc"
                          rows={5}
                          value={reqForm.description}
                          onChange={(e) => setReqForm((p) => ({ ...p, description: e.target.value }))}
                          placeholder={t.contactPage.requestForm.descriptionPlaceholder}
                          className="aurora-input resize-y"
                        />
                        {reqErrors.description && (
                          <p className="mt-1.5 text-xs text-red-300">{reqErrors.description}</p>
                        )}
                      </div>

                      <div>
                        <label htmlFor="req-password" className="mb-1.5 block text-sm font-medium text-[#EAF2FC]">
                          {t.contactPage.requestForm.password}{' '}
                          <span className="text-xs font-normal text-[#86A8CF]">({t.common.optional})</span>
                        </label>
                        <input
                          id="req-password"
                          type="password"
                          autoComplete="new-password"
                          value={reqForm.password}
                          onChange={(e) => setReqForm((p) => ({ ...p, password: e.target.value }))}
                          placeholder={t.contactPage.requestForm.passwordPlaceholder}
                          className="aurora-input"
                          dir="ltr"
                        />
                        <p className="mt-1.5 text-xs leading-relaxed text-[#86A8CF]">{t.contactPage.requestForm.passwordHint}</p>
                      </div>

                      <div className="grid gap-5 sm:grid-cols-2">
                        <div>
                          <label htmlFor="req-budget" className="mb-1.5 block text-sm font-medium text-[#EAF2FC]">
                            {t.contactPage.requestForm.budget}{' '}
                            <span className="text-xs font-normal text-[#86A8CF]">({t.common.optional})</span>
                          </label>
                          <input
                            id="req-budget"
                            type="text"
                            value={reqForm.budget}
                            onChange={(e) => setReqForm((p) => ({ ...p, budget: e.target.value }))}
                            placeholder={t.contactPage.requestForm.budgetPlaceholder}
                            className="aurora-input"
                          />
                        </div>

                        <div>
                          <span className="mb-1.5 block text-sm font-medium text-[#EAF2FC]">
                            {t.contactPage.requestForm.preferredMethod}
                          </span>
                          <div className="grid grid-cols-3 gap-2">
                            {['EMAIL', 'PHONE', 'WHATSAPP'].map((method) => {
                              const active = reqForm.preferredMethod === method;
                              return (
                                <button
                                  key={method}
                                  type="button"
                                  onClick={() => setReqForm((p) => ({ ...p, preferredMethod: method }))}
                                  className={`rounded-xl border px-2 py-2.5 text-xs font-semibold transition-colors focus-ring ${
                                    active
                                      ? 'border-[#007EFF] bg-[#007EFF]/20 text-white'
                                      : 'border-white/15 bg-[#0D3058]/60 text-[#AEC8E6] hover:text-white'
                                  }`}
                                >
                                  {t.contactPage.requestForm.methods[method]}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </div>

                      <button
                        type="submit"
                        disabled={reqSubmitting}
                        className="aurora-btn-primary inline-flex w-full items-center justify-center gap-2 rounded-xl px-7 py-3.5 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-60 focus-ring sm:w-auto"
                      >
                        <Send className="h-4 w-4" />
                        <span>
                          {reqSubmitting ? t.contactPage.requestForm.submitting : t.contactPage.requestForm.submit}
                        </span>
                      </button>
                    </form>
                  )
                ) : msgSuccess ? (
                  <div className="flex flex-col items-center py-8 text-center">
                    <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-400">
                      <CheckCircle2 className="h-8 w-8" />
                    </div>
                    <h2 className="mt-5 text-2xl font-bold text-white">{t.contactPage.messageForm.successTitle}</h2>
                    <p className="mt-2.5 max-w-md text-sm leading-relaxed text-[#AEC8E6]">
                      {t.contactPage.messageForm.successDesc}
                    </p>
                    <button
                      type="button"
                      onClick={() => setMsgSuccess(false)}
                      className="aurora-btn-secondary mt-7 rounded-xl px-6 py-2.5 text-sm font-semibold focus-ring"
                    >
                      {t.contactPage.messageForm.sendAnother}
                    </button>
                  </div>
                ) : (
                  <form onSubmit={submitMessage} noValidate className="space-y-6">
                    <div>
                      <h2 className="text-2xl font-bold text-white">{t.contactPage.messageForm.title}</h2>
                      <p className="mt-1.5 text-sm text-[#AEC8E6]">{t.contactPage.messageForm.subtitle}</p>
                    </div>

                    {msgServerError && (
                      <div className="flex items-start gap-3 rounded-xl border border-red-500/35 bg-red-500/10 p-4 text-sm text-red-200" role="alert">
                        <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-400" />
                        <span>{msgServerError}</span>
                      </div>
                    )}

                    <div className="grid gap-5 sm:grid-cols-2">
                      <div>
                        <label htmlFor="msg-name" className="mb-1.5 block text-sm font-medium text-[#EAF2FC]">
                          {t.contactPage.messageForm.name} <span className="text-[#8FC3FF]">*</span>
                        </label>
                        <input
                          id="msg-name"
                          type="text"
                          value={msgForm.name}
                          onChange={(e) => setMsgForm((p) => ({ ...p, name: e.target.value }))}
                          placeholder={t.contactPage.messageForm.namePlaceholder}
                          className="aurora-input"
                        />
                        {msgErrors.name && <p className="mt-1.5 text-xs text-red-300">{msgErrors.name}</p>}
                      </div>

                      <div>
                        <label htmlFor="msg-email" className="mb-1.5 block text-sm font-medium text-[#EAF2FC]">
                          {t.contactPage.messageForm.email} <span className="text-[#8FC3FF]">*</span>
                        </label>
                        <input
                          id="msg-email"
                          type="email"
                          dir="ltr"
                          value={msgForm.email}
                          onChange={(e) => setMsgForm((p) => ({ ...p, email: e.target.value }))}
                          placeholder={t.contactPage.messageForm.emailPlaceholder}
                          className="aurora-input"
                        />
                        {msgErrors.email && <p className="mt-1.5 text-xs text-red-300">{msgErrors.email}</p>}
                      </div>
                    </div>

                    <div className="grid gap-5 sm:grid-cols-2">
                      <div>
                        <label htmlFor="msg-phone" className="mb-1.5 block text-sm font-medium text-[#EAF2FC]">
                          {t.contactPage.messageForm.phone}{' '}
                          <span className="text-xs font-normal text-[#86A8CF]">({t.common.optional})</span>
                        </label>
                        <input
                          id="msg-phone"
                          type="tel"
                          dir="ltr"
                          value={msgForm.phone}
                          onChange={(e) => setMsgForm((p) => ({ ...p, phone: e.target.value }))}
                          placeholder={t.contactPage.messageForm.phonePlaceholder}
                          className="aurora-input"
                        />
                      </div>

                      <div>
                        <label htmlFor="msg-subject" className="mb-1.5 block text-sm font-medium text-[#EAF2FC]">
                          {t.contactPage.messageForm.subject} <span className="text-[#8FC3FF]">*</span>
                        </label>
                        <input
                          id="msg-subject"
                          type="text"
                          value={msgForm.subject}
                          onChange={(e) => setMsgForm((p) => ({ ...p, subject: e.target.value }))}
                          placeholder={t.contactPage.messageForm.subjectPlaceholder}
                          className="aurora-input"
                        />
                        {msgErrors.subject && <p className="mt-1.5 text-xs text-red-300">{msgErrors.subject}</p>}
                      </div>
                    </div>

                    <div>
                      <label htmlFor="msg-body" className="mb-1.5 block text-sm font-medium text-[#EAF2FC]">
                        {t.contactPage.messageForm.message} <span className="text-[#8FC3FF]">*</span>
                      </label>
                      <textarea
                        id="msg-body"
                        rows={5}
                        value={msgForm.message}
                        onChange={(e) => setMsgForm((p) => ({ ...p, message: e.target.value }))}
                        placeholder={t.contactPage.messageForm.messagePlaceholder}
                        className="aurora-input resize-y"
                      />
                      {msgErrors.message && <p className="mt-1.5 text-xs text-red-300">{msgErrors.message}</p>}
                    </div>

                    <button
                      type="submit"
                      disabled={msgSubmitting}
                      className="aurora-btn-primary inline-flex w-full items-center justify-center gap-2 rounded-xl px-7 py-3.5 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-60 focus-ring sm:w-auto"
                    >
                      <Send className="h-4 w-4" />
                      <span>
                        {msgSubmitting ? t.contactPage.messageForm.submitting : t.contactPage.messageForm.submit}
                      </span>
                    </button>
                  </form>
                )}
              </div>
            </div>

            {/* Info Column */}
            <aside className="lg:col-span-4">
              <div className="aurora-panel rounded-3xl p-7">
                <h2 className="text-xl font-bold text-white">{t.contactPage.infoTitle}</h2>

                <div className="mt-6 space-y-5">
                  {settings?.email && (
                    <div className="flex items-start gap-3.5">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#007EFF]/15 text-[#5EA9FF]">
                        <Mail className="h-5 w-5" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-[#AEC8E6]">{t.contactPage.emailLabel}</p>
                        <a href={`mailto:${settings.email}`} className="break-all text-sm font-semibold text-white hover:text-[#8FC3FF]">
                          {settings.email}
                        </a>
                      </div>
                    </div>
                  )}

                  {contacts.length > 0 ? (
                    <div className="flex items-start gap-3.5">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#007EFF]/15 text-[#4A97FF]">
                        <Phone className="h-5 w-5" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-[#AEC8E6]">{t.contactPage.phoneLabel}</p>
                        <ul className="mt-1.5 space-y-2">
                          {contacts.map((c) => {
                            const digits = String(c.phone || '').replace(/[^0-9]/g, '');
                            return (
                              <li key={digits} className="text-sm leading-relaxed">
                                <span className="font-semibold text-white">{lang === 'ar' ? c.nameAr : c.nameEn}</span>
                                <span className="text-[#AEC8E6]"> · {lang === 'ar' ? c.roleAr : c.roleEn}</span>
                                <br />
                                <a href={`tel:+${digits}`} dir="ltr" className="font-semibold text-[#8FC3FF] hover:underline">
                                  +{digits}
                                </a>
                                <a
                                  href={`https://wa.me/${digits}`}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  aria-label={`WhatsApp ${lang === 'ar' ? c.nameAr : c.nameEn}`}
                                  title={`WhatsApp ${lang === 'ar' ? c.nameAr : c.nameEn}`}
                                  className="ms-2 inline-flex h-6 w-6 items-center justify-center rounded-md text-[#4A97FF] transition-colors hover:bg-[#4A97FF]/10 hover:text-[#8FC3FF]"
                                >
                                  <WhatsAppIcon className="h-4 w-4" />
                                </a>
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    </div>
                  ) : settings?.phone ? (
                    <div className="flex items-start gap-3.5">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#007EFF]/15 text-[#4A97FF]">
                        <Phone className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-xs font-medium text-[#AEC8E6]">{t.contactPage.phoneLabel}</p>
                        <a href={`tel:${settings.phone}`} dir="ltr" className="text-sm font-semibold text-white hover:text-[#8FC3FF]">
                          {settings.phone}
                        </a>
                      </div>
                    </div>
                  ) : null}

                  {address && (
                    <div className="flex items-start gap-3.5">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#007EFF]/15 text-[#5EA9FF]">
                        <MapPin className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-xs font-medium text-[#AEC8E6]">{t.contactPage.addressLabel}</p>
                        <p className="text-sm font-semibold text-white">{address}</p>
                      </div>
                    </div>
                  )}

                  {workingHours && (
                    <div className="flex items-start gap-3.5">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#007EFF]/15 text-[#4A97FF]">
                        <Clock className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-xs font-medium text-[#AEC8E6]">{t.contactPage.hoursLabel}</p>
                        <p className="text-sm font-semibold text-white">{workingHours}</p>
                      </div>
                    </div>
                  )}

                  {!settings?.email && !settings?.phone && contacts.length === 0 && !address && !workingHours && (
                    <p className="rounded-xl border border-white/10 bg-[#0D3058]/60 p-4 text-xs leading-relaxed text-[#AEC8E6]">
                      {t.contactPage.infoNotSet}
                    </p>
                  )}
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}
