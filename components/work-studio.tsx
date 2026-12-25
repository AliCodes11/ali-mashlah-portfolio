'use client';

import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { useLanguage } from '@/lib/language';
import { studioProjects } from '@/lib/studio-projects';
import type { StudioInput } from './studio-renderer';

type Studio = ReturnType<typeof import('./studio-renderer').createStudio>;

export function WorkStudio() {
  const { language, t } = useLanguage();
  const [chapter, setChapter] = useState(0);
  const [selection, setSelection] = useState([0, 0, 0]);
  const [live, setLive] = useState(false);
  const shell = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const host = useRef<HTMLDivElement>(null);
  const studio = useRef<Studio | null>(null);
  const current = useRef<StudioInput>({ progress: 0, selection: [0,0,0], pointerX: 0, pointerY: 0 });
  const drag = useRef<{ id: number; x: number; y: number } | null>(null);
  const viewed = studioProjects[Math.max(0, chapter - 1)];
  const currentView = selection[Math.max(0, chapter - 1)];
  const still = chapter > 0 && currentView ? viewed.views[currentView].src : chapter === 0 ? '/images/studio/hero.webp' : viewed.cover;

  useEffect(() => {
    const wrapper = shell.current;
    const art = stage.current;
    const container = host.current;
    if (!wrapper || !art || !container) return;
    const stops = Array.from(wrapper.querySelectorAll<HTMLElement>('[data-studio-chapter]'));
    const preference = matchMedia('(prefers-reduced-motion: reduce)');
    const network = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    let active = true;
    let visible = false;
    let pending = false;
    let frame = 0;
    let previousChapter = -1;
    let pausedByUser = false;

    function clear() {
      studio.current?.dispose();
      studio.current = null;
    }

    async function initialize() {
      if (!active || pending || studio.current || preference.matches || network?.saveData || pausedByUser || !container) return;
      pending = true;
      try {
        const { createStudio } = matchMedia('(pointer:coarse), (max-width:760px)').matches
          ? await import('./mobile-studio')
          : await import('./studio-renderer');
        if (!active || preference.matches || pausedByUser) return;
        studio.current = createStudio(container, () => { if (active) setLive(true); }, () => {
          pausedByUser = true;
          if (active) setLive(false);
          queueMicrotask(clear);
        });
        studio.current.setVisible(visible);
        studio.current.update(current.current);
      } catch {
        if (active) setLive(false);
        clear();
        pausedByUser = true;
      } finally {
        pending = false;
      }
    }

    const centers = new Float64Array(stops.length);
    let introHeight = 1;
    let introTop = 0;
    let lineOffset = 0;
    let mobile = false;

    function cacheLayout() {
      mobile = innerWidth <= 760;
      // The stage uses svh. Keep the chapter positions stable as browser bars collapse.
      lineOffset = mobile ? (innerHeight + (art?.offsetHeight ?? 0) + 60) / 2 : innerHeight * .53;
      const scroll = window.scrollY;
      stops.forEach((section, index) => {
        const rect = section.getBoundingClientRect();
        centers[index] = scroll + rect.top + rect.height / 2;
        if (index === 0) {
          introHeight = Math.max(1, rect.height);
          introTop = scroll + rect.top;
        }
      });
      schedule();
    }

    function measure() {
      frame = 0;
      const scroll = window.scrollY;
      const line = scroll + lineOffset;
      // Hold the composition while the corresponding controls are in reach.
      let value = 0;
      for (let index = 1; index < centers.length; index++) {
        const interval = centers[index] - centers[index - 1];
        const fraction = (line - centers[index - 1]) / Math.max(1, interval);
        const mix = Math.max(0, Math.min(1, (fraction - .24) / .52));
        value += mix;
      }
      if (mobile && value <= 1) {
        const fraction = Math.min(1, Math.max(0, (scroll + 60 - introTop) / introHeight));
        value = fraction;
      }
      const chapterIndex = Math.min(3, Math.round(value));
      if (previousChapter !== chapterIndex) {
        setChapter(chapterIndex);
        previousChapter = chapterIndex;
      }
      if (current.current.progress === value) return;
      current.current.progress = value;
      studio.current?.update(current.current);
    }

    function schedule() {
      if (visible && !frame) frame = requestAnimationFrame(measure);
    }

    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      studio.current?.setVisible(visible);
      if (visible) { schedule(); void initialize(); }
    }, { rootMargin: '48px' });
    visibility.observe(art);

    function changePreference() {
      if (preference.matches) {
        clear();
        setLive(false);
      } else if (visible) void initialize();
    }

    preference.addEventListener('change', changePreference);
    window.addEventListener('scroll', schedule, { passive: true });
    const layoutObserver = new ResizeObserver(cacheLayout);
    stops.forEach(section => layoutObserver.observe(section));
    layoutObserver.observe(art);
    function resizeViewport() {
      if (!mobile || innerWidth > 760) cacheLayout();
    }
    window.addEventListener('resize', resizeViewport, { passive: true });
    cacheLayout();
    measure();
    return () => {
      active = false;
      visibility.disconnect();
      preference.removeEventListener('change', changePreference);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', resizeViewport);
      layoutObserver.disconnect();
      cancelAnimationFrame(frame);
      clear();
    };
  }, []);

  function select(index: number, view: number) {
    const next = selection.map((item, position) => position === index ? view : item);
    current.current.selection = next;
    setSelection(next);
    if (chapter !== index + 1) {
      shell.current?.querySelectorAll('[data-studio-chapter]')[index + 1]?.scrollIntoView({ block: 'center' });
    }
    studio.current?.update(current.current);
  }

  function pointer(x: number, y: number) {
    if (!live) return;
    current.current.pointerX = x;
    current.current.pointerY = y;
    studio.current?.update(current.current);
  }

  function point(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType === 'touch') {
      if (!drag.current || drag.current.id !== event.pointerId) return;
      const dx = Math.abs(event.clientX - drag.current.x);
      if (dx < 5 || dx < Math.abs(event.clientY - drag.current.y)) return;
      pointer(Math.max(-1, Math.min(1, (event.clientX - drag.current.x) / 130)), Math.max(-1, Math.min(1, (event.clientY - drag.current.y) / 160)));
      return;
    }
    const bounds = event.currentTarget.getBoundingClientRect();
    pointer(2 * (event.clientX - bounds.left) / bounds.width - 1, 2 * (event.clientY - bounds.top) / bounds.height - 1);
  }

  return <section className="studio" aria-label={t('Selected work and introduction', 'التعريف والأعمال المختارة')}>
    <div className="pf-wrap studio-grid" ref={shell}>
      <section className="studio-intro" data-studio-chapter>
        <p className="studio-available"><i/>{t('Damascus, Syria · Freelancing since 2024', 'دمشق، سوريا · مستقل منذ ٢٠٢٤')}</p>
        <h1>{language === 'ar' ? <>علي<br/>{' '}مشلح<span>.</span></> : <>Ali<br/>{' '}Mashlah<span>.</span></>}</h1>
        <p className="studio-role">{t('Full-stack developer', 'مطوّر برمجيات متكامل')}</p>
        <p className="studio-brief">{t('I build web and mobile applications for businesses, from customer-facing marketplaces to the systems that run behind them.', 'أبني تطبيقات ويب وجوال للشركات، من الأسواق الإلكترونية إلى الأنظمة التي تديرها.')}</p>
        <div className="studio-actions">
          <a className="pf-button pf-solid" href="#work">{t('Explore my work', 'تصفّح أعمالي')} <ArrowDown size={16}/></a>
          <a className="pf-button pf-line" href="#contact">{t('Discuss a project', 'ناقش مشروعك')} <ArrowUpRight size={17}/></a>
        </div>
      </section>

      <aside className="studio-art" aria-label={t('Interactive device preview', 'معاينة تفاعلية للأجهزة')}>
        <div className="studio-stage" data-chapter={chapter} data-live={live} ref={stage}
          onPointerDown={event => {
            if (event.pointerType !== 'touch' || !live) return;
            drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
            event.currentTarget.setPointerCapture(event.pointerId);
          }}
          onPointerMove={point}
          onPointerLeave={() => { if (!drag.current) pointer(0,0); }}
          onPointerUp={() => { if (drag.current) { drag.current = null; pointer(0,0); } }}
          onPointerCancel={() => { drag.current = null; pointer(0,0); }}>
          <div className="studio-light" aria-hidden="true"/>
          {!live && <div className={`studio-still${chapter > 0 && currentView ? ' studio-still-screen' : ''}`}>
            <img key={still} src={still} width="1040" height="920" fetchPriority={chapter === 0 ? 'high' : undefined}
              alt={t(`${viewed.title} device preview`, `معاينة واجهة ${viewed.titleAr}`)}/>
          </div>}
          <div className="studio-canvas" ref={host} aria-hidden="true"/>
          <div className="studio-caption"><span>{t(viewed.title, viewed.titleAr)}</span><span>{t(viewed.category, viewed.categoryAr)}</span></div>
        </div>
      </aside>

      {studioProjects.map((project,index) => <section key={project.slug} data-studio-chapter
        className="studio-chapter" id={index === 0 ? 'work' : project.slug}>
        <p className="studio-overline">{t(project.status, project.statusAr)}</p>
        <h2>{t(project.title, project.titleAr)}<span>.</span></h2>
        <p>{t(project.description, project.descriptionAr)}</p>
        {project.views.length > 1 && <div className="studio-switch" aria-label={t('Choose a product screen', 'اختر واجهة للعرض')}>
          {project.views.map((view, viewIndex) => <button key={view.src} type="button" aria-pressed={selection[index] === viewIndex}
            onClick={() => select(index, viewIndex)}>{t(view.title,view.ar)}</button>)}
        </div>}
        <a className="studio-case-link" href={`/work/${project.slug}`}>{t('View case study', 'عرض دراسة الحالة')} <ArrowUpRight size={18}/></a>
      </section>)}
    </div>
  </section>;
}

