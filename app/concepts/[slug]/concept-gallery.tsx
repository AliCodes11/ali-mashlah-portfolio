'use client';

import { lazy, Suspense, useRef, useState } from 'react';
import { ArrowDownRight, ArrowLeft, ArrowRight, ArrowUpRight, Maximize2, X } from 'lucide-react';
import type { Concept } from '@/lib/concepts';
import { LanguageSwitch, useLanguage } from '@/lib/language';
import './concept-gallery.css';

const Bayt = lazy(() => import('./experience').then(module => ({ default: module.Bayt })));
const Tablely = lazy(() => import('./experience').then(module => ({ default: module.Tablely })));
const SignalLab = lazy(() => import('./experience').then(module => ({ default: module.SignalLab })));

function InteractivePreview({ slug }: { slug: string }) {
  const { t } = useLanguage();
  return <section className={`cg-preview cp cp-${slug}`}>
    <Suspense fallback={<p role="status">{t('Loading the preview…', 'جارٍ تحميل المعاينة…')}</p>}>
      {slug === 'bayt' ? <Bayt/> : slug === 'tablely' ? <Tablely/> : <SignalLab/>}
    </Suspense>
  </section>;
}

export function ConceptGallery({ item, next }: { item: Concept; next: Concept }) {
  const { language, t } = useLanguage();
  const rtl = language === 'ar';
  const [active, setActive] = useState(0);
  const [showPreview, setShowPreview] = useState(!item.screens);
  const dialog = useRef<HTMLDialogElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const screens = item.screens;
  const screen = screens?.[active];
  const Back = rtl ? ArrowRight : ArrowLeft;
  const Forward = rtl ? ArrowLeft : ArrowRight;

  function open(index: number) {
    setActive(index);
    dialog.current?.showModal();
  }

  function move(delta: number) {
    if (!screens?.length) return;
    setActive(index => (index + screens.length + delta) % screens.length);
  }

  return <main className="cg">
    <header className="cg-nav cg-wrap">
      <a href="/projects"><Back size={17} aria-hidden="true"/>{t('All projects', 'كل المشاريع')}</a>
      <LanguageSwitch/>
    </header>
    <div className="cg-wrap">
      <header className="cg-intro">
        <p>{t(item.type, item.typeAr)} <span>{screens ? t('Concept', 'تصوّر تصميمي') : t('Experiment', 'تجربة')}</span></p>
        <h1><bdi>{item.title}</bdi></h1>
        <div><p>{t(item.description, item.arabic)}</p>
          {item.interactive && screens && <button className="cg-preview-button" aria-expanded={showPreview} aria-controls="concept-live-preview" type="button" onClick={() => setShowPreview(value => !value)}>
            {showPreview ? t('Hide live preview', 'إخفاء المعاينة التفاعلية') : t('Try the live preview', 'جرّب المعاينة التفاعلية')} <ArrowDownRight size={17} aria-hidden="true"/>
          </button>}
        </div>
      </header>
      {showPreview && <div id="concept-live-preview"><InteractivePreview slug={item.slug}/></div>}
      {screens && <>
        <section className="cg-grid" aria-label={t('Project screens', 'شاشات المشروع')}>
          {screens.map((entry, index) => <figure key={entry.id}>
            <button type="button" onClick={() => open(index)} aria-label={`${t('Enlarge', 'كبّر')}: ${t(entry.label, entry.arabic)}`}>
              <img src={entry.image} width="1200" height="800" loading={index === 0 ? 'eager' : 'lazy'} decoding="async" alt=""/>
              <span className="cg-expand" aria-hidden="true"><Maximize2 size={19}/></span>
            </button>
            <figcaption>{t(entry.label, entry.arabic)}</figcaption>
          </figure>)}
        </section>
        <dialog
          className="cg-dialog" ref={dialog} aria-label={t('Fullscreen gallery', 'معرض بملء الشاشة')}
          onClick={event => { if (event.currentTarget === event.target) dialog.current?.close(); }}
          onKeyDown={event => {
            if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
            event.preventDefault();
            move((event.key === 'ArrowRight' ? 1 : -1) * (rtl ? -1 : 1));
          }}
        >
          <div className="cg-dialog-shell">
            <header><span aria-live="polite">{screen && t(screen.label,screen.arabic)} <small>{active + 1} / {screens.length}</small></span><button type="button" className="cg-icon" aria-label={t('Close gallery', 'إغلاق المعرض')} onClick={() => dialog.current?.close()}><X size={21}/></button></header>
            <div className="cg-full-image"
              onPointerDown={event => { if (event.pointerType === 'touch') touch.current = { x: event.clientX, y: event.clientY }; }}
              onPointerCancel={() => { touch.current = null; }}
              onPointerUp={event => {
                const start = touch.current;
                touch.current = null;
                if (!start) return;
                const dx = event.clientX - start.x, dy = event.clientY - start.y;
                if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) move(Math.sign(-dx) * (rtl ? -1 : 1));
              }}
            >{screen && <img key={screen.id} src={screen.image} alt={t(screen.label, screen.arabic)} width="1200" height="800"/>}</div>
            <footer>
              <button type="button" className="cg-icon" aria-label={t('Previous screen','الشاشة السابقة')} onClick={() => move(-1)}><Back size={20}/></button>
              <button type="button" className="cg-icon" aria-label={t('Next screen','الشاشة التالية')} onClick={() => move(1)}><Forward size={20}/></button>
            </footer>
          </div>
        </dialog>
      </>}
      <footer className="cg-next"><a href={`/concepts/${next.slug}`}><span>{t('Next project','المشروع التالي')}</span><strong><bdi>{next.title}</bdi></strong><ArrowUpRight size={23} aria-hidden="true"/></a></footer>
    </div>
  </main>;
}
