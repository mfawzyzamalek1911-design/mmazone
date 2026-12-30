import { useEffect } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { useSite } from '../../context/SiteContext';

export function SeoHead({ title, description }) {
  const { lang } = useLanguage();
  const { settings } = useSite();

  useEffect(() => {
    const defaultTitle = lang === 'ar' ? settings?.seoTitleAr : settings?.seoTitleEn;
    const defaultDesc = lang === 'ar' ? settings?.seoDescriptionAr : settings?.seoDescriptionEn;

    document.title = title ? `${title} | ${settings?.companyName || 'MMA Zone'}` : defaultTitle || 'MMA Zone';

    let meta = document.querySelector('meta[name="description"]');
    if (!meta) {
      meta = document.createElement('meta');
      meta.setAttribute('name', 'description');
      document.head.appendChild(meta);
    }
    meta.setAttribute('content', description || defaultDesc || '');
  }, [title, description, lang, settings]);

  return null;
}
