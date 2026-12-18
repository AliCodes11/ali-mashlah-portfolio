'use client';

import { createContext, useContext, useLayoutEffect, useState, type ReactNode } from 'react';

export type Language = 'en' | 'ar';
const key = 'ali-portfolio-language';
const LanguageContext = createContext<{
  language: Language;
  setLanguage: (language: Language) => void;
}>({ language: 'en', setLanguage: () => {} });

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, updateLanguage] = useState<Language>('en');

  useLayoutEffect(() => {
    const parameter = new URLSearchParams(location.search).get('lang');
    let preference = parameter;
    if (preference !== 'ar' && preference !== 'en') {
      try { preference = localStorage.getItem(key); } catch { preference = null; }
    }
    if (preference === 'ar' || preference === 'en') updateLanguage(preference);
  }, []);

  useLayoutEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
  }, [language]);

  function setLanguage(next: Language) {
    updateLanguage(next);
    try { localStorage.setItem(key, next); } catch { /* Language still works within the page. */ }
    const url = new URL(window.location.href);
    if (url.searchParams.has('lang')) {
      url.searchParams.set('lang', next);
      window.history.replaceState(window.history.state, '', url);
    }
  }

  return <LanguageContext.Provider value={{ language, setLanguage }}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const { language, setLanguage } = useContext(LanguageContext);
  return { language, setLanguage, t: (english: string, arabic: string) => language === 'ar' ? arabic : english };
}

export function LanguageSwitch({ className }: { className?: string }) {
  const { language, setLanguage } = useLanguage();
  return <button className={className} type="button" lang={language === 'en' ? 'ar' : 'en'} onClick={() => setLanguage(language === 'en' ? 'ar' : 'en')}>
    {language === 'en' ? 'العربية' : 'English'}
  </button>;
}
