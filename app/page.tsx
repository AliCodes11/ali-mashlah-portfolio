'use client';

import { useRef, useState, type SubmitEvent } from 'react';
import { ArrowUpRight, Check, Code2, Copy, Mail, MessageCircle, X } from 'lucide-react';
import { useLanguage } from '@/lib/language';
import { site } from '@/lib/site';
import { PortfolioHeader } from '@/components/portfolio-header';
import { ProjectCatalog } from '@/components/project-catalog';
import { WorkStudio } from '@/components/work-studio';

const services = [
  ['Web & e-commerce', 'مواقع وتجارة إلكترونية', 'Storefronts, marketplaces, and landing pages.', 'متاجر إلكترونية وأسواق وصفحات هبوط.'],
  ['Mobile applications', 'تطبيقات الجوال', 'Flutter apps and shared web and mobile backends.', 'تطبيقات Flutter وأنظمة خلفية مشتركة للويب والجوال.'],
  ['Dashboards & integrations', 'لوحات الإدارة والتكاملات', 'Admin tools, APIs, Telegram bots, and AI features.', 'أدوات الإدارة، واجهات API، بوتات تيليغرام، وميزات الذكاء الاصطناعي.'],
  ['Development support', 'دعم التطوير', 'Feature development, maintenance, and agency subcontracting.', 'تطوير الميزات، الصيانة، والتعاون مع الوكالات.'],
];

function Contact() {
  const { t } = useLanguage();
  const dialog = useRef<HTMLDialogElement>(null);
  const [copy,setCopy] = useState<'idle' | 'done' | 'manual'>('idle');

  function inquiry(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const subject = data.get('subject')?.toString().trim() ?? '';
    const details = data.get('details')?.toString().trim() ?? '';
    if (!subject || !details) {
      const field = event.currentTarget.elements.namedItem(!subject ? 'subject' : 'details') as HTMLInputElement;
      field.focus();
      return;
    }
    location.href = `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(details)}`;
  }

  return <section className="pf-contact" id="contact">
    <div className="pf-wrap pf-contact-inner">
      <div>
        <h2>{t('Have a project?', 'لديك مشروع؟')}</h2>
        <a className="pf-email" href={`mailto:${site.email}`} dir="ltr">{site.email} <ArrowUpRight size={20}/></a>
      </div>
      <div className="pf-contact-actions">
        <a className="pf-button pf-solid" href={site.whatsapp}><MessageCircle size={18}/>{t('Message on WhatsApp', 'راسلني على واتساب')}</a>
        <button className="pf-button pf-line" type="button" onClick={() => dialog.current?.showModal()}>
          <Mail size={18}/>{t('Project inquiry', 'استفسار عن مشروع')}
        </button>
        <div className="pf-contact-tools">
          <button type="button" onClick={async () => {
            try { await navigator.clipboard.writeText(site.email); setCopy('done'); } catch { setCopy('manual'); }
          }}>{copy === 'done' ? <Check size={16}/> : <Copy size={16}/> }<span aria-live="polite">
            {copy === 'done' ? t('Copied', 'تم النسخ') : copy === 'manual' ? t('Select the email to copy', 'حدّد البريد لنسخه') : t('Copy email', 'نسخ البريد')}
          </span></button>
          <a href={site.github}><Code2 size={16}/> GitHub <ArrowUpRight size={13}/></a>
        </div>
      </div>
    </div>
    <dialog className="pf-dialog" ref={dialog} aria-labelledby="inquiry-heading">
      <div className="pf-dialog-head"><h3 id="inquiry-heading">{t('Project inquiry', 'استفسار عن مشروع')}</h3>
        <button type="button" onClick={() => dialog.current?.close()} aria-label={t('Close','إغلاق')}><X size={21}/></button>
      </div>
      <form onSubmit={inquiry}>
        <label>{t('Project or company name','اسم المشروع أو الشركة')}<input name="subject" required maxLength={100}/></label>
        <label>{t('What do you need built or fixed?','ماذا تحتاج أن تطوّر أو تصلح؟')}<textarea name="details" required rows={5} maxLength={1000}/></label>
        <button className="pf-button pf-solid" type="submit">{t('Open email draft', 'فتح مسودة البريد')} <ArrowUpRight size={17}/></button>
      </form>
    </dialog>
  </section>;
}

export default function Home() {
  const { t } = useLanguage();
  return <div className="pf" id="top">
    <a className="skip-link" href="#portfolio-content">{t('Skip to content', 'انتقل إلى المحتوى')}</a>
    <PortfolioHeader home/>
    <main id="portfolio-content">
      <WorkStudio/>
      <section className="pf-wrap pf-more" id="collection">
        <div className="pf-section-head"><h2>{t('More projects', 'المزيد من المشاريع')}<span>.</span></h2>
          <a className="pf-button pf-line" href="/projects">{t('View all projects', 'عرض جميع المشاريع')} <ArrowUpRight size={17}/></a>
        </div>
        <ProjectCatalog curated/>
      </section>
      <section className="pf-services" id="services">
        <div className="pf-wrap pf-services-inner"><h2>{t('Services', 'الخدمات')}<span>.</span></h2>
          <ul>{services.map(([en,ar,detailEn,detailAr]) => <li key={en}><h3>{t(en,ar)}</h3><p>{t(detailEn,detailAr)}</p></li>)}</ul>
        </div>
      </section>
      <section className="pf-wrap pf-about" id="about">
        <img src="/images/ali-profile.webp" alt={t('Portrait of Ali Mashlah','صورة علي مشلح')} width="680" height="780" decoding="async" loading="lazy"/>
        <div><h2>{t('About', 'نبذة عنّي')}<span>.</span></h2>
          <p>{t('I’m Ali, a full-stack developer based in Syria with about three years of development experience. I study artificial intelligence and data science at university. I work independently and with agency teams, from implementing a feature against an existing API to building the frontend and backend for a new application.', 'أنا علي، مطوّر برمجيات متكامل من سوريا، ولديّ نحو ثلاث سنوات من الخبرة في التطوير. أدرس الذكاء الاصطناعي وعلوم البيانات في الجامعة. أعمل بشكل مستقل أو مع فرق الوكالات، من تطوير ميزة مرتبطة بواجهة برمجية قائمة إلى بناء الواجهتين الأمامية والخلفية لتطبيق جديد.')}</p>
        </div>
      </section>
      <Contact/>
    </main>
    <footer className="pf-wrap pf-footer"><span>© {t('Ali Mashlah', 'علي مشلح')}</span><a href="#top">{t('Back to top','العودة إلى الأعلى')} ↑</a></footer>
  </div>;
}
