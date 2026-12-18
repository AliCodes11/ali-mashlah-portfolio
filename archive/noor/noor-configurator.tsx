'use client';

import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Minus, Plus, RotateCcw, Sun } from 'lucide-react';
import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { useLanguage } from '@/lib/language';
import {
  defaultConfiguration, finishes, isConfiguration, views, type Configuration, type Finish, type View,
} from './noor-config';

const storageKey = 'ali-noor-configuration';
type Scene = ReturnType<typeof import('./noor-scene').createNoorScene>;

export function NoorConfigurator() {
  const { language, setLanguage, t } = useLanguage();
  const [configuration, setConfiguration] = useState(defaultConfiguration);
  const [ready, setReady] = useState(false);
  const [mode, setMode] = useState<'loading' | 'live' | 'still'>('loading');
  const [quote, setQuote] = useState<Configuration | null>(null);
  const host = useRef<HTMLDivElement>(null);
  const scene = useRef<Scene | null>(null);
  const current = useRef(configuration);
  const orbit = useRef({ target: { ...views.studio } as View, dragging: false });
  const pointer = useRef<{ id: number; x: number; y: number } | null>(null);

  const ar = language === 'ar';
  const finish = finishes[configuration.finish];
  const currency = new Intl.NumberFormat(ar ? 'ar' : 'en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });

  useEffect(() => {
    try {
      const saved: unknown = JSON.parse(localStorage.getItem(storageKey) ?? 'null');
      if (isConfiguration(saved)) setConfiguration(saved);
    } catch {
      // Preferences are optional when persistent browser storage is unavailable.
    } finally {
      setReady(true);
    }
  }, []);

  useEffect(() => {
    current.current = configuration;
    scene.current?.invalidate();
    if (!ready) return;
    try {
      localStorage.setItem(storageKey, JSON.stringify(configuration));
    } catch {
      // Changes remain available for the current page session.
    }
  }, [configuration, ready]);

  useEffect(() => {
    let active = true;
    const element = host.current;
    if (!element) return;

    import('./noor-scene').then(({ createNoorScene }) => {
      if (!active) return;
      scene.current = createNoorScene(element, () => current.current, orbit.current, () => setMode('still'));
      setMode('live');
    }).catch(() => {
      if (active) setMode('still');
    });

    return () => {
      active = false;
      scene.current?.dispose();
      scene.current = null;
    };
  }, []);

  function update(partial: Partial<Configuration>) {
    setConfiguration((previous) => ({ ...previous, ...partial }));
    setQuote(null);
  }

  function changeView(next: Partial<View>) {
    orbit.current.target = { ...orbit.current.target, ...next };
    scene.current?.invalidate();
  }

  function rotate(x: number, y: number) {
    const view = orbit.current.target;
    changeView({
      azimuth: view.azimuth + x,
      elevation: Math.max(-0.02, Math.min(0.65, view.elevation + y)),
    });
  }

  function zoom(direction: number) {
    const distance = orbit.current.target.distance + direction * 0.44;
    changeView({ distance: Math.max(3.75, Math.min(7.7, distance)) });
  }

  function beginDrag(event: PointerEvent<HTMLDivElement>) {
    if (mode !== 'live' || pointer.current || event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    pointer.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
    orbit.current.dragging = true;
  }

  function drag(event: PointerEvent<HTMLDivElement>) {
    const previous = pointer.current;
    if (!previous || previous.id !== event.pointerId) return;
    rotate((previous.x - event.clientX) * 0.009, (previous.y - event.clientY) * 0.007);
    pointer.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
  }

  function endDrag(event: PointerEvent<HTMLDivElement>) {
    if (pointer.current?.id !== event.pointerId) return;
    pointer.current = null;
    orbit.current.dragging = false;
  }

  function reset() {
    setConfiguration(defaultConfiguration);
    setQuote(null);
    changeView(views.studio);
  }

  const viewButtons = [
    { label: t('Turn left', 'أدر لليسار'), Icon: ArrowLeft, action: () => rotate(-0.4, 0) },
    { label: t('Turn right', 'أدر لليمين'), Icon: ArrowRight, action: () => rotate(0.4, 0) },
    { label: t('Tilt up', 'أمل للأعلى'), Icon: ArrowUp, action: () => rotate(0, 0.13) },
    { label: t('Tilt down', 'أمل للأسفل'), Icon: ArrowDown, action: () => rotate(0, -0.13) },
    { label: t('Zoom out', 'صغّر الصورة'), Icon: Minus, action: () => zoom(1) },
    { label: t('Zoom in', 'كبّر الصورة'), Icon: Plus, action: () => zoom(-1) },
  ];

  return (
    <main className="noor-page" lang={language} dir={ar ? 'rtl' : 'ltr'}>
      <header className="noor-header">
        <a href={ar ? '/?lang=ar#demos' : '/#demos'}>{ar ? <ArrowRight size={15} /> : <ArrowLeft size={15} />}{t('Portfolio', 'الأعمال')}</a>
        <b dir="ltr">N<span>OO</span>R</b>
        <button type="button" onClick={() => setLanguage(ar ? 'en' : 'ar')} lang={ar ? 'en' : 'ar'}>{ar ? 'English' : 'العربية'}</button>
      </header>
      <div className="noor-layout">
        <section className="noor-stage" aria-label={t('Qamar lamp preview', 'معاينة مصباح قمر')}>
          <div className="noor-backup" aria-hidden="true" data-power={configuration.power} data-loading={mode === 'loading'} style={{ '--metal-color': finish.color, '--glow': configuration.brightness / 100 } as React.CSSProperties}><span /><i /></div>
          <div className="noor-canvas" ref={host} data-live={mode === 'live'} onPointerDown={beginDrag} onPointerMove={drag} onPointerUp={endDrag} onPointerCancel={endDrag} onLostPointerCapture={endDrag} />
          <div className="noor-stage-label">
            <span>{t('QAMAR • 01', 'قمر • ٠١')}</span>
            <span aria-live="polite">{mode === 'loading' ? t('Preparing the 3D view…', 'جارٍ تجهيز المعاينة ثلاثية الأبعاد…') : mode === 'live' ? t('Drag to rotate', 'اسحب لتدوير المصباح') : t('Illustrated preview', 'معاينة توضيحية')}</span>
          </div>
          {mode === 'live' && <div className="noor-view-controls" role="group" aria-label={t('Viewing controls', 'عناصر التحكم بالعرض')} dir="ltr">
            {viewButtons.map(({ label, Icon, action }) => <button key={label} type="button" onClick={action} aria-label={label} title={label}><Icon size={16} /></button>)}
          </div>}
        </section>
        <section className="noor-panel" aria-labelledby="noor-product">
          <p className="noor-kicker">{t('NOOR / CONCEPT COLLECTION', 'نور / مجموعة تجريبية')}</p>
          <h1 id="noor-product">{t('Qamar', 'قمر')}</h1>
          <p className="noor-description">{t('A fluted glass table lamp inspired by Damascene metalwork.', 'مصباح طاولة بزجاج مضلّع مستوحى من حرفة تشكيل المعادن في دمشق.')}</p>
          <fieldset>
            <legend>{t('Finish', 'التشطيب')}</legend>
            <div className="noor-finishes">
              {(Object.keys(finishes) as Finish[]).map((key) => (
                <button key={key} type="button" aria-pressed={configuration.finish === key} onClick={() => update({ finish: key })}>
                  <i style={{ backgroundColor: finishes[key].color }} />{finishes[key][language]}
                </button>
              ))}
            </div>
          </fieldset>
          <div className="noor-power">
            <span><Sun size={17} />{t('Light', 'الإضاءة')}</span>
            <button type="button" role="switch" aria-label={t('Light', 'الإضاءة')} aria-checked={configuration.power} onClick={() => update({ power: !configuration.power })}>{configuration.power ? t('On', 'تعمل') : t('Off', 'مطفأة')}</button>
          </div>
          <label className="noor-range">
            <span>{t('Brightness', 'السطوع')}<output>{configuration.brightness}%</output></span>
            <input type="range" min="10" max="100" step="1" value={configuration.brightness} onChange={(event) => update({ brightness: Number(event.target.value) })} />
          </label>
          <label className="noor-range">
            <span>{t('Color temperature', 'حرارة اللون')}<output dir="ltr">{configuration.temperature} K</output></span>
            <input type="range" min="2200" max="5000" step="100" value={configuration.temperature} onChange={(event) => update({ temperature: Number(event.target.value) })} />
          </label>
          <div className="noor-estimate"><span>{t('Sample price', 'سعر تقديري')}</span><strong>{currency.format(finish.price)}</strong></div>
          <div className="noor-actions">
            <button type="button" className="noor-quote-button" onClick={() => setQuote(configuration)}>{t('Generate sample quote', 'إنشاء عرض سعر تجريبي')}</button>
            <button type="button" className="noor-reset" onClick={reset} title={t('Reset configuration', 'إعادة الإعدادات')} aria-label={t('Reset configuration', 'إعادة الإعدادات')}><RotateCcw size={18} /></button>
          </div>
          <div aria-live="polite">
            {quote && <p className="noor-quote">{t('Qamar sample quote', 'عرض سعر تجريبي لمصباح قمر')} · {finishes[quote.finish][language]} · <b>{currency.format(finishes[quote.finish].price)}</b></p>}
          </div>
        </section>
      </div>
    </main>
  );
}
