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

const workflows = {
  'souq-alsham': {
    title: ['Selling and browsing through interruptions', 'متابعة البيع والتصفّح عند الانقطاع'],
    details: [
      ['My role', 'دوري', 'I built the complete frontend, including the Arabic listing and browsing screens shown below. I also built the Telegram bot and worked with the team on the backend.', 'بنيت الواجهة الأمامية بالكامل بما فيها شاشات نشر الإعلانات وتصفّحها بالعربية الموضّحة أدناه. وطوّرت بوت تيليغرام وعملت مع الفريق على النظام الخلفي.'],
      ['The seller’s problem', 'مشكلة البائع', 'A seller may have picked several photos before having to put the phone down. Finding the same images again means repeating work.', 'قد يضطر البائع إلى ترك الهاتف بعد اختيار عدة صور للإعلان. والبحث عنها من جديد يعني تكرار العمل.'],
      ['Returning to a draft', 'العودة إلى المسودة', 'Reopening a draft brings back the previously selected images. The seller can check those photos and continue preparing the listing.', 'عند فتح المسودة تظهر الصور التي اختارها البائع سابقاً، فيراجعها ويتابع إعداد الإعلان من حيث توقّف.'],
      ['Browsing during a refresh', 'التصفّح أثناء التحديث', 'A refresh can interrupt someone comparing ads. Souq keeps the listings already loaded on screen, so the buyer can keep reading while waiting for updates.', 'قد يقاطع التحديث مشترياً يقارن بين إعلانين. تبقى الإعلانات المحمّلة ظاهرة على الشاشة، فيتابع القراءة ريثما تصل البيانات الجديدة.'],
    ],
  },
  'lafah': {
    title: ['One market, multiple stores', 'سوق واحد لمتاجر متعددة'],
    details: [
      ['Buyers', 'المشترون', 'Shoppers could explore stores and browse their products in Arabic or English.', 'كان بإمكان المتسوّقين استكشاف المتاجر وتصفّح منتجاتها بالعربية أو الإنجليزية.'],
      ['Vendors', 'البائعون', 'A dedicated dashboard let vendors manage their products and orders.', 'أتاحت لوحة تحكّم مخصّصة للبائعين إدارة منتجاتهم وطلباتهم.'],
    ],
  },
  'pocket-shop': {
    title: ['How shoppers find products', 'كيف يجد المتسوّقون المنتجات'],
    details: [
      ['Three interfaces, one database', 'ثلاث واجهات وقاعدة بيانات واحدة', 'I built the MySQL database used by the customer website, the administration dashboard and our team’s Flutter app.', 'بنيت قاعدة بيانات MySQL التي يستخدمها موقع العملاء ولوحة الإدارة وتطبيق Flutter الذي عملنا عليه كفريق.'],
      ['Search and filtering', 'البحث والتصفية', 'I implemented search and filters in the storefront. Previous shopper activity helps prioritize relevant results.', 'نفّذت البحث والتصفية في المتجر. يساعد نشاط المتسوّق السابق على ترتيب النتائج الأكثر صلة باهتماماته أولاً.'],
      ['Weighted recommendations', 'توصيات بأوزان مختلفة', 'I gave different interactions different weights to identify preferences for product categories, colors and related shades.', 'أعطيت التفاعلات أوزاناً مختلفة لتحديد تفضيلات المتسوّق لفئات المنتجات والألوان ودرجاتها المتقاربة.'],
      ['Illustrative example', 'مثال توضيحي', 'A shopper who often explores dark shirts might see recommendations for shirts in similar dark shades.', 'قد تظهر لمن يتصفّح القمصان الداكنة باستمرار توصيات بقمصان بدرجات داكنة متقاربة.'],
    ],
  },
} as const;

function CaseNotes({ slug }: { slug: FeaturedCaseSlug }) {
  const { t } = useLanguage();
  const { title, details } = workflows[slug];
  return (
    <section className="case-notes" aria-labelledby="case-workflows">
      <h2 id="case-workflows">{t(title[0], title[1])}</h2>
      <dl>
        {details.map(([en, ar, body, bodyAr]) => (
          <div key={en}><dt>{t(en, ar)}</dt><dd>{t(body, bodyAr)}</dd></div>
        ))}
      </dl>
    </section>
  );
}

export function FeaturedCaseStudy({ slug, next }: { slug: FeaturedCaseSlug; next: Project }) {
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
              {slug === 'lafah' && <a href="#interfaces">{t('Explore screenshots', 'تصفّح لقطات الشاشة')} <ArrowDown size={16} /></a>}
            </div>
          </div>
        </header>

        <CaseCover slug={slug} />

        <CaseNotes slug={slug} />
        {slug === 'souq-alsham' && <InterfaceGallery images={souqScreens} label={t('App screens', 'واجهات التطبيق')} />}
        {slug === 'pocket-shop' && <PocketShowcase />}
        {slug === 'lafah' && <InterfaceGallery images={lafahScreens} label={t('Storefront', 'واجهة السوق')} />}
      </article>
      <footer className="case-footer case-wrap">
        <a href={`/work/${next.slug}`}><span>{t('Next project', 'المشروع التالي')}</span><strong>{nextTitle}</strong><ArrowUpRight size={21} /></a>
        <a href={`mailto:${site.email}`}>{t('Get in touch', 'تواصل معي')} <ArrowUpRight size={17} /></a>
      </footer>
    </main>
  );
}
