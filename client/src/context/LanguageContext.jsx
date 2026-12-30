import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { translations } from '../i18n/translations';

const LANG_KEY = 'mmazone_lang';
const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(() => {
    try {
      const saved = localStorage.getItem(LANG_KEY);
      return saved === 'ar' || saved === 'en' ? saved : 'en';
    } catch {
      return 'en';
    }
  });

  const isRTL = lang === 'ar';

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = isRTL ? 'rtl' : 'ltr';
    try {
      localStorage.setItem(LANG_KEY, lang);
    } catch {
      // ignore
    }
  }, [lang, isRTL]);

  const setLang = (next) => {
    if (next === 'ar' || next === 'en') {
      setLangState(next);
    }
  };

  const toggleLang = () => setLangState((prev) => (prev === 'en' ? 'ar' : 'en'));

  const value = useMemo(() => {
    const t = translations[lang];
    const pick = (obj, field) => {
      if (!obj) return '';
      const localized = lang === 'ar' ? obj[`${field}Ar`] : obj[`${field}En`];
      return localized ?? obj[`${field}En`] ?? obj[`${field}Ar`] ?? '';
    };
    return { lang, isRTL, setLang, toggleLang, t, pick };
  }, [lang, isRTL]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used within LanguageProvider');
  return ctx;
}
