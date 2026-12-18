'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Play, Square } from 'lucide-react';
import { useLanguage } from '@/lib/language';
import './cradle-experience.css';

const source = '/experiences/newtons-cradle/index.html';

export function CradleExperience() {
  const { language, t } = useLanguage();
  const [active, setActive] = useState(false);
  const frame = useRef<HTMLIFrameElement>(null);
  const visible = useRef(true);

  function send(type: string, value: Record<string, string | boolean>) {
    frame.current?.contentWindow?.postMessage({ type, ...value }, window.location.origin);
  }

  useEffect(() => {
    if (!active || !frame.current) return;
    const observer = new IntersectionObserver(([entry]) => {
      visible.current = entry.isIntersecting;
      send('portfolio-cradle-visibility', { visible: visible.current });
    });
    observer.observe(frame.current);
    return () => observer.disconnect();
  }, [active]);

  useEffect(() => send('portfolio-cradle-language', { language }), [language]);

  const Icon = active ? Square : Play;
  return <section className="cradle-feature" aria-labelledby="experience-heading">
    <div className="cradle-feature-heading">
      <h2 id="experience-heading">{t('Newton’s Cradle','مهد نيوتن')}</h2>
      <p>{t('Release a ball or drag it, then vary the gravity, mass, and material.','حرّر إحدى الكرات أو اسحبها، ثم جرّب تغيير الجاذبية والكتلة والمادة.')}</p>
    </div>
    <div className="cradle-feature-frame">
      <div className="cradle-feature-bar">
        <button type="button" onClick={() => setActive(!active)} aria-expanded={active} aria-controls="cradle-viewport">
          <Icon size={15} aria-hidden="true"/>{active ? t('Close simulation','أغلق المحاكاة') : t('Load simulation','حمّل المحاكاة')}
        </button>
        <a href={`${source}?lang=${language}`} target="_blank" rel="noopener noreferrer">
          {t('Open full screen','افتح بملء الشاشة')}<ArrowUpRight size={16} aria-hidden="true"/>
        </a>
      </div>
      <div id="cradle-viewport">
        {active ? <iframe ref={frame} title={t('Newton’s Cradle simulation','محاكاة مهد نيوتن')} src={source} allow="fullscreen" allowFullScreen onLoad={() => {
          send('portfolio-cradle-language', { language });
          send('portfolio-cradle-visibility', { visible: visible.current });
        }}/> :
          <img width="1120" height="630" src="/images/demos/newtons-cradle.webp" alt={t('Steel balls suspended on the cradle frame','كرات معدنية معلّقة على إطار مهد نيوتن')} loading="lazy" decoding="async"/>}
      </div>
    </div>
  </section>;
}
