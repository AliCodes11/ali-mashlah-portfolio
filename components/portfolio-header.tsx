'use client';

import { useState } from 'react';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { LanguageSwitch, useLanguage } from '@/lib/language';

export function PortfolioHeader({ home = false }: { home?: boolean }) {
  const { t } = useLanguage();
  const [menu, setMenu] = useState(false);
  const local = home ? '' : '/';
  const navigation = [
    [`${local}#work`, 'Work', 'الأعمال'],
    ['/projects', 'Projects', 'المشاريع'],
    [`${local}#about`, 'About', 'نبذة'],
  ];
  return <header className="pf-header">
    <div className="pf-wrap pf-header-inner">
      <a className="pf-brand" href={home ? '#top' : '/'} aria-label={t('Ali Mashlah home', 'الصفحة الرئيسية لعلي مشلح')}>
        <img src="/brand.svg" alt="" width="34" height="34"/><span>{t('Ali Mashlah', 'علي مشلح')}</span>
      </a>
      <nav className={menu ? 'pf-nav is-open' : 'pf-nav'} id="portfolio-navigation" aria-label={t('Main navigation', 'التنقّل الرئيسي')}>
        {navigation.map(([href,en,ar]) => <a key={href} href={href} onClick={() => setMenu(false)}>{t(en,ar)}</a>)}
      </nav>
      <div className="pf-header-actions">
        <LanguageSwitch className="pf-language"/>
        <a href={`${local}#contact`} className="pf-header-contact">{t('Contact', 'تواصل')} <ArrowUpRight size={15}/></a>
        <button type="button" className="pf-menu" aria-label={t('Menu','القائمة')} aria-expanded={menu}
          aria-controls="portfolio-navigation" onClick={() => setMenu(!menu)}>{menu ? <X size={21}/> : <Menu size={21}/>}</button>
      </div>
    </div>
  </header>;
}
