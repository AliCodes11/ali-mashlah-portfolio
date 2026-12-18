'use client';

import { useRef, useState, type SubmitEvent } from 'react';
import { ArrowUpRight, Check, Code2, Copy, Download, Mail, MessageCircle, X } from 'lucide-react';
import { useLanguage } from '@/lib/language';
import { site } from '@/lib/site';
import { PortfolioHeader } from '@/components/portfolio-header';
import { ProjectCatalog } from '@/components/project-catalog';
import { WorkStudio } from '@/components/work-studio';

const services = [
  ['Web applications & e-commerce', 'تطبيقات ويب وتجارة إلكترونية', 'Online stores and marketplaces for buyers and sellers.', 'متاجر إلكترونية وأسواق تجمع البائعين والمشترين.'],
  ['Mobile applications', 'تطبيقات الجوال', 'Flutter apps and shared web and mobile backends.', 'تطبيقات Flutter وأنظمة خلفية مشتركة للويب والجوال.'],
  ['Dashboards & integrations', 'لوحات الإدارة والتكاملات', 'Admin dashboards connected to your backend and existing APIs.', 'لوحات تحكّم مرتبطة بأنظمتك الخلفية وواجهاتك البرمجية الحالية.'],
  ['Software maintenance', 'صيانة البرمجيات', 'I troubleshoot and customize existing applications for local shops.', 'أشخّص أعطال التطبيقات القائمة وأصلحها وأخصّصها لاحتياجات المتاجر المحلية.'],
  ['Development support', 'دعم التطوير', 'I work with agency teams to add features to existing software.', 'أتعاون مع فرق الوكالات لإضافة ميزات إلى البرمجيات القائمة.'],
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
          <a href={`tel:${site.phone}`} dir="ltr">{site.phone}</a>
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
          <p>{t('I’m Ali Mashlah, a full-stack developer based in Damascus, Syria. I build and maintain web and mobile applications using React, Flutter, Laravel and MySQL.', 'أنا علي مشلح، مطوّر برمجيات متكامل من دمشق، سوريا. أبني تطبيقات الويب والجوال وأصونها باستخدام React وFlutter وLaravel وMySQL.')}</p>
          <p>{t('I study Information Technology Engineering at Damascus University, specializing in Artificial Intelligence Engineering.', 'أدرس هندسة تقانة المعلومات في جامعة دمشق، باختصاص هندسة الذكاء الصنعي.')}</p>
          <a className="pf-button pf-line" href="/Ali-Mashlah-CV.pdf" download style={{ marginTop: 20 }}>
            <Download size={16} aria-hidden="true"/>{t('Download CV (PDF)', 'تحميل السيرة الذاتية (PDF)')}
          </a>
        </div>
      </section>
      <section className="pf-services" id="experience">
        <div className="pf-wrap pf-services-inner"><h2>{t('Experience', 'الخبرة')}<span>.</span></h2>
          <ul>
            <li><h3>{t('Freelance Full-Stack Developer', 'مطوّر برمجيات متكامل مستقل')}</h3>
              <p>{t('January 2024 – Present', 'كانون الثاني ٢٠٢٤ – حتى الآن')}</p>
              <p>{t('I’ve completed paid remote assignments, built web and mobile apps independently, and repaired and customized software for local shops. With agency teams, I’ve integrated new features with existing APIs.', 'أنجزت أعمالاً مدفوعة عن بُعد، وبنيت تطبيقات ويب وجوال بشكل مستقل، وأصلحت برامج لمتاجر محلية وخصّصتها لاحتياجاتها. وعملت مع فرق وكالات لربط ميزات جديدة بواجهات برمجية قائمة.')}</p>
            </li>
            <li><h3>{t('Programming Tutor', 'مدرّس خصوصي للبرمجة')}</h3>
              <p>{t('I teach ', 'أدرّس ')}<bdi dir="ltr">C#, Python, CSS, ASP.NET {t('and', 'و')} Django</bdi>{t(' to computer science and IT engineering students, including learners in technical institutes and virtual university programs.', ' لطلاب علوم الحاسوب وهندسة المعلوماتية والمعاهد التقنية وبرامج الجامعة الافتراضية.')}</p>
            </li>
          </ul>
        </div>
      </section>
      <Contact/>
    </main>
    <footer className="pf-wrap pf-footer"><span>© {t('Ali Mashlah', 'علي مشلح')}</span><a href="#top">{t('Back to top','العودة إلى الأعلى')} ↑</a></footer>
  </div>;
}
