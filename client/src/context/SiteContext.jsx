import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiRequest } from '../api/client';
import { coreServicesCatalog } from '../data/coreServices';

const SiteContext = createContext(null);

const defaultSettings = {
  companyName: 'MMA Zone',
  taglineEn: 'Technology & Business Solutions',
  taglineAr: 'حلول التكنولوجيا والأعمال',
  seoTitleEn: 'MMA Zone — Technology & Business Solutions',
  seoTitleAr: 'MMA Zone — حلول التكنولوجيا والأعمال',
  seoDescriptionEn:
    'MMA Zone delivers custom software development and professional accounting services for modern businesses.',
  seoDescriptionAr:
    'تقدم MMA Zone خدمات تطوير البرمجيات والمحاسبة الاحترافية لدعم الشركات الحديثة.',
  email: 'mfawzyzamalek1911@gmail.com',
  phone: '+201004995155',
  addressEn: 'Capital Mall, behind the Court, Fifth Settlement, New Cairo, Cairo, Egypt',
  addressAr: 'كابيتال مول، خلف المحكمة، التجمع الخامس، القاهرة الجديدة، القاهرة',
  contacts: [
    { nameEn: 'Mohamed Fawzy', nameAr: 'محمد فوزي', roleEn: 'Accountant & Finance Manager', roleAr: 'محاسب ومدير مالي', phone: '+201065471234' },
    { nameEn: 'Abdelfattah Hamed', nameAr: 'عبدالفتاح حامد', roleEn: 'Accountant', roleAr: 'محاسب', phone: '+201095604095' },
    { nameEn: 'Mahmoud Eissa', nameAr: 'محمود عيسي', roleEn: 'Software Engineer', roleAr: 'مهندس سوفت وير', phone: '+201004995155' },
  ],
};

export function SiteProvider({ children }) {
  const [settings, setSettings] = useState(defaultSettings);
  const [content, setContent] = useState({});
  const [services, setServices] = useState(coreServicesCatalog);
  const [stats, setStats] = useState({
    softwareServices: 7,
    accountingServices: 6,
    totalServices: 13,
    publishedProjects: 0,
    teamMembers: 0,
  });
  const [loading, setLoading] = useState(true);
  const [isLive, setIsLive] = useState(false);

  const refreshSite = useCallback(async () => {
    try {
      const [siteRes, servicesRes] = await Promise.all([
        apiRequest('/api/public/site'),
        apiRequest('/api/public/services'),
      ]);
      if (siteRes?.settings) {
        // Keep local defaults for any field the API leaves null/empty.
        const incoming = Object.fromEntries(
          Object.entries(siteRes.settings).filter(([, v]) => v !== null && v !== undefined && v !== '')
        );
        setSettings((prev) => ({ ...prev, ...incoming }));
      }
      if (siteRes?.content) setContent(siteRes.content);
      if (siteRes?.stats) setStats(siteRes.stats);
      if (Array.isArray(servicesRes?.services) && servicesRes.services.length > 0) {
        setServices(servicesRes.services);
      }
      setIsLive(true);
    } catch {
      // Backend or PostgreSQL unavailable; retain official core services without fabricating data.
      setIsLive(false);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshSite();
  }, [refreshSite]);

  const getContent = useCallback(
    (key, lang, fallback = '') => {
      const block = content[key];
      if (!block) return fallback;
      const val = lang === 'ar' ? block.ar : block.en;
      return val && val.trim() ? val : fallback;
    },
    [content]
  );

  return (
    <SiteContext.Provider
      value={{
        settings,
        content,
        services,
        stats,
        loading,
        isLive,
        refreshSite,
        getContent,
      }}
    >
      {children}
    </SiteContext.Provider>
  );
}

export function useSite() {
  const ctx = useContext(SiteContext);
  if (!ctx) throw new Error('useSite must be used within SiteProvider');
  return ctx;
}
