'use client';

import { ArrowLeft, ArrowRight } from 'lucide-react';
import { LanguageSwitch, useLanguage } from '@/lib/language';

export default function NotFound() {
  const { language, t } = useLanguage();
  const Arrow = language === 'ar' ? ArrowRight : ArrowLeft;
  return <main className="pf pf-not-found pf-wrap">
    <div><a className="pf-brand" href="/"><img src="/brand.svg" alt="" width="33" height="33"/>{t('ALI MASHLAH','علي مشلح')}</a>
    <LanguageSwitch className="pf-language"/></div>
    <p className="pf-kicker">404</p>
    <h1>{t('Page not found.','الصفحة غير موجودة.')}</h1>
    <a className="pf-button pf-solid" href="/"><Arrow size={17}/>{t('Back to the portfolio','العودة إلى معرض الأعمال')}</a>
  </main>;
}
