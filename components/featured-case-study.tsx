'use client';

import { useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Maximize2 } from 'lucide-react';
import { LanguageSwitch, useLanguage } from '@/lib/language';
import { site } from '@/lib/site';
import { featuredCaseCopy, isFeaturedCase, souqLinks, souqScreens, type CaseImage, type FeaturedCaseSlug } from '@/lib/case-studies';
import type { Project } from '@/lib/projects';
import { CaseLightbox } from '@/components/case-lightbox';
import { PocketShowcase } from '@/components/pocket-showcase';
import './case-study.css';

const lafahScreens = [
  { src: '/images/lafah/home.webp', title: ['Marketplace on desktop', 'السوق على سطح المكتب'], width: 1280, height: 649 },
  { src: '/images/lafah/mobile.webp', title: ['Marketplace on mobile', 'السوق على الهاتف'], width: 430, height: 589 },
] as const satisfies readonly CaseImage[];

const pocketCoverScreens = [
  { src: '/images/pocket-shop/web/storefront-home.webp', title: ['Web storefront', 'متجر الويب'], width: 1440, height: 1000 },
  { src: '/images/pocket-shop/admin/dashboard.webp', title: ['Admin dashboard', 'لوحة الإدارة'], width: 1440, height: 1000 },
  { src: '/images/pocket-shop/mobile/product-details.webp', title: ['Mobile app', 'تطبيق الهاتف'], width: 412, height: 915 },
] as const satisfies readonly CaseImage[];

function CaseCover({ slug }: { slug: FeaturedCaseSlug }) {
  const { t } = useLanguage();
  const images = slug === 'souq-alsham'
    ? [souqScreens[3], souqScreens[0], souqScreens[4]]
    : slug === 'pocket-shop' ? pocketCoverScreens : lafahScreens;
  return (
    <figure className={`case-cover case-cover--${slug}`}>
      {images.map((image, index) => (
        <div className={`case-device case-device-${index + 1}`} key={image.src}>
          <img
            src={image.src}
            width={image.width}
            height={image.height}
            alt={t(image.title[0], image.title[1])}
            fetchPriority={index === (slug === 'souq-alsham' ? 1 : 0) ? 'high' : undefined}
            decoding="async"
          />
        </div>
      ))}
    </figure>
  );
}

function InterfaceGallery({ images, label }: { images: readonly CaseImage[]; label: string }) {
  const { t } = useLanguage();
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(false);
  const image = images[active];
  return (
    <section className="case-interfaces" id="interfaces" aria-labelledby="case-interfaces-title">
      <h2 id="case-interfaces-title">{label}</h2>
      <div className="case-interface-layout">
        <div className="case-interface-picker" role="group" aria-label={t('Choose a screen', 'اختر واجهة')}>
          {images.map((item, index) => (
            <button type="button" aria-pressed={index === active} key={item.src} onClick={() => setActive(index)}>
              <span className="case-picker-thumb">
                <img src={item.src} width={item.width} height={item.height} alt="" loading="lazy" decoding="async" />
              </span>
              <span>{t(item.title[0], item.title[1])}</span>
              <ArrowUpRight size={15} aria-hidden="true" />
            </button>
          ))}
        </div>
        <button
          className="case-interface-preview"
          type="button"
          onClick={() => setOpen(true)}
          aria-label={t(`Enlarge ${image.title[0]}`, `كبّر صورة ${image.title[1]}`)}
        >
          <img key={image.src} src={image.src} width={image.width} height={image.height} alt={t(image.title[0], image.title[1])} decoding="async" />
          <span><Maximize2 size={17} />{t('Fullscreen', 'ملء الشاشة')}</span>
        </button>
      </div>
      {open && <CaseLightbox images={images} startAt={active} onClose={() => setOpen(false)} />}
    </section>
  );
}

function SouqCaseNotes() {
  const { t } = useLanguage();
  return (
    <section className="case-notes" aria-labelledby="souq-workflows">
      <h2 id="souq-workflows">{t('Built for interruptions', 'مصمّم لتحمّل الانقطاع')}</h2>
      <div>
        <p>{t(
          'Returning sellers can reopen a listing draft with its selected images. Previously loaded listings stay visible while the app refreshes.',
          'يمكن للبائع العودة إلى مسودة الإعلان بصورها المحدّدة. وتبقى الإعلانات المحمّلة ظاهرة أثناء تحديث البيانات.',
        )}</p>
      </div>
    </section>
  );
}

function LafahCaseNotes() {
  const { t } = useLanguage();
  return (
    <section className="case-notes" aria-labelledby="lafah-workflows">
      <h2 id="lafah-workflows">{t('Marketplace workflows', 'أدوار مستخدمي السوق')}</h2>
      <dl>
        <div><dt>{t('Buyers', 'المتسوّقون')}</dt><dd>{t('Browse stores and offers, choose product options and follow orders.', 'يتصفّحون المتاجر والعروض، ويختارون مواصفات المنتجات ويتابعون الطلبات.')}</dd></div>
        <div><dt>{t('Vendors', 'البائعون')}</dt><dd>{t('Maintain a storefront, manage products and prepare orders.', 'يديرون واجهات متاجرهم ومنتجاتهم ويجهّزون الطلبات.')}</dd></div>
        <div><dt>{t('Administrators', 'المشرفون')}</dt><dd>{t('Review store applications and oversee listings and offers.', 'يراجعون طلبات اعتماد المتاجر ويشرفون على المنتجات والعروض.')}</dd></div>
      </dl>
    </section>
  );
}

export function FeaturedCaseStudy({ slug, project, next }: { slug: FeaturedCaseSlug; project: Project; next: Project }) {
  const { language, t } = useLanguage();
  const content = featuredCaseCopy[slug];
  const nextTitle = isFeaturedCase(next.slug) ? t(featuredCaseCopy[next.slug].title[0], featuredCaseCopy[next.slug].title[1])
    : next.slug === 'newtons-cradle' ? t(next.title, 'مهد نيوتن') : next.title;
  const Back = language === 'ar' ? ArrowRight : ArrowLeft;

  return (
    <main className={`feature-case feature-case--${slug}`}>
      <nav className="case-nav case-wrap" aria-label={t('Case study navigation', 'تصفّح دراسة الحالة')}>
        <a className="case-wordmark" href="/" aria-label={t('Ali Mashlah, homepage', 'علي مشلح، الصفحة الرئيسية')}>AM<span>.</span></a>
        <a className="case-back" href="/#work"><Back size={16} />{t('Work', 'الأعمال')}</a>
        <div>
          <LanguageSwitch className="case-language" />
          <a className="case-nav-contact" href="/#contact">{t('Contact', 'تواصل')} <ArrowUpRight size={15} /></a>
        </div>
      </nav>

      <article className="case-wrap">
        <header className="case-intro">
          <h1>{t(content.title[0], content.title[1])}</h1>
          <div className="case-intro-copy">
            <p>{t(content.intro[0], content.intro[1])}</p>
            <div className="case-links">
              {slug === 'souq-alsham' && souqLinks.map(({ href, label }) => (
                <a key={href} href={href} target="_blank" rel="noopener noreferrer">{t(label[0], label[1])} <ArrowUpRight size={15} /></a>
              ))}
              {slug === 'pocket-shop' && <a href="#interfaces">{t('View screens', 'تصفّح الواجهات')} <ArrowDown size={16} /></a>}
              {slug === 'lafah' && project.live && <a href={project.live} target="_blank" rel="noopener noreferrer">{t('Open Lafah', 'افتح لفّة')} <ArrowUpRight size={15} /></a>}
            </div>
          </div>
        </header>

        <CaseCover slug={slug} />

        {slug === 'souq-alsham' && <>
          <InterfaceGallery images={souqScreens} label={t('App screens', 'واجهات التطبيق')} />
          <SouqCaseNotes />
        </>}
        {slug === 'pocket-shop' && <PocketShowcase />}
        {slug === 'lafah' && <>
          <InterfaceGallery images={lafahScreens} label={t('Storefront', 'واجهة السوق')} />
          <LafahCaseNotes />
        </>}
      </article>
      <footer className="case-footer case-wrap">
        <a href={`/work/${next.slug}`}><span>{t('Next project', 'المشروع التالي')}</span><strong>{nextTitle}</strong><ArrowUpRight size={21} /></a>
        <a href={`mailto:${site.email}`}>{t('Get in touch', 'تواصل معي')} <ArrowUpRight size={17} /></a>
      </footer>
    </main>
  );
}
