'use client';

import { ArrowLeft, ArrowRight, ArrowUpRight, Code2 } from 'lucide-react';
import { LanguageSwitch, useLanguage } from '@/lib/language';
import type { Project } from '@/lib/projects';
import { site } from '@/lib/site';
import { CradleExperience } from '@/components/cradle-experience';

const arabic = {
  'newtons-cradle': {
    title: 'مهد نيوتن',
    summary: 'مختبر تفاعلي لاستكشاف حركة البندول والتصادمات في مشهد ثلاثي الأبعاد.',
    approach: 'فصلنا حساب الحركة عن تحديث المشهد وعناصر التحكم. يمكنك تغيير عدد الكرات، وطول الخيط، والكتلة، والجاذبية، ثم سحب الكرات ومشاهدة الأثر.',
    note: 'محاكاة تعليمية مبسّطة. انفصال الكرة عند تخطّي حدّ الكتلة قاعدة مبرمجة في التجربة.',
  },
  'car-dealership': {
    title: 'معرض سيارات OpenGL',
    summary: 'مشهد ثلاثي الأبعاد على ويندوز يجمع سيارات وصالة عرض وإضاءة وكاميرات.',
    approach: 'بُنيت السيارات وأجزاء المعرض كمكوّنات منفصلة. يمكن التنقّل بين الكاميرات وتحريك الأبواب والمركبات داخل حدود المشهد.',
    note: 'مشروع برمجة رسوميات باستخدام C++ وOpenGL على ويندوز.',
  },
  'apartment-booking': {
    title: 'حجز الشقق',
    summary: 'تطبيق Flutter وLaravel لتصفّح الشقق وإدارة الحجوزات بين المستأجرين وأصحاب العقارات.',
    approach: 'يعرض التطبيق صور العقارات وتفاصيلها، ويتيح إضافة المفضّلة وإرسال طلبات الحجز. لأصحاب العقارات واجهة مستقلة لقبول الطلبات أو رفضها ومتابعة سجلّ الحجوزات.',
    note: 'يعرض المشروع تجربة الحجز وارتباط تطبيق الهاتف بواجهة Laravel.',
  },
  'inventory-management': {
    title: 'الإنتاج والمخزون',
    summary: 'تطبيق سطح مكتب لإدارة المخزون وتوزيع المهام بين المديرين والمشرفين.',
    approach: 'تستخدم الواجهات Java Swing، وتفصل النماذج البرمجية بين بيانات المخزون والمهام. تُحفَظ البيانات في ملفات، وتُنفَّذ بعض المهام في الخلفية.',
    note: 'مشروع أكاديمي لتطبيق مفاهيم البرمجة الكائنية ومعالجة الملفات والمهام المتزامنة.',
  },
  'chores-app': {
    title: 'تطبيق المهام المنزلية',
    summary: 'تطبيق Flutter وLaravel لمتابعة المهام المنزلية المشتركة عبر تحديثات لحظية.',
    approach: 'يتصل تطبيق الهاتف بخادم Laravel لعرض المهام المشتركة وتحديثها. يتضمّن المستودع العام الشيفرة البرمجية للمشروع.',
    note: 'يمكنك الاطّلاع على التطبيق والنظام الخلفي في المستودع العام.',
  },
} as const;

export function ArchiveCaseStudy({ project, next }: { project: Project; next: Project }) {
  const { language, t } = useLanguage();
  const copy = arabic[project.slug as keyof typeof arabic];
  const title = copy ? t(project.title, copy.title) : project.title;
  const Back = language === 'ar' ? ArrowRight : ArrowLeft;
  return <main className="pf arc-case">
    <header className="pf-wrap arc-nav">
      <a className="pf-brand" href="/"><img src="/brand.svg" alt="" width="33" height="33"/>{t('ALI MASHLAH','علي مشلح')}</a>
      <a href="/projects"><Back size={17}/>{t('Project collection','مجموعة المشاريع')}</a>
      <LanguageSwitch className="pf-language"/>
    </header>
    <article className="pf-wrap">
      <header className="arc-intro">
        <p className="pf-kicker">{t(project.category, project.category === 'Graphics' ? 'رسوميات' : project.category === 'Desktop' ? 'تطبيق سطح مكتب' : 'ويب وجوال')}</p>
        <h1>{title}</h1>
        <p>{copy ? t(project.summary,copy.summary) : project.summary}</p>
        <div className="arc-links">
          {project.slug === 'newtons-cradle' && <a className="pf-button pf-solid" href="#experience-heading">{t('Try the experiment','جرّب المحاكاة')}<ArrowUpRight size={17}/></a>}
          {project.repository && <a className="pf-button pf-line" href={project.repository}><Code2 size={17}/>{t('View source','اطّلع على الشيفرة')}</a>}
        </div>
      </header>
      {project.slug === 'newtons-cradle' && <CradleExperience/>}
      <section className="arc-detail">
        <h2>{t('How it works','كيف يعمل المشروع')}</h2>
        <div><p>{copy ? t(project.approach,copy.approach) : project.approach}</p><p><bdi>{project.stack.join(' · ')}</bdi></p><p>{copy ? t(project.note,copy.note) : project.note}</p></div>
      </section>
      {language === 'en' && <div className="arc-features">{project.features.map(feature => <section key={feature.title}><h3>{feature.title}</h3><p>{feature.text}</p></section>)}</div>}
      <footer className="arc-nav"><a href={`/work/${next.slug}`}>{t('Next project','المشروع التالي')} <ArrowUpRight size={17}/></a><a href={`mailto:${site.email}`}>{t('Let’s talk','لنتحدّث')} <ArrowUpRight size={17}/></a></footer>
    </article>
  </main>;
}
