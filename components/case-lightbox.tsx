'use client';

import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { ArrowLeft, ArrowRight, X } from 'lucide-react';
import type { CaseImage } from '@/lib/case-studies';
import { useLanguage } from '@/lib/language';

export function CaseLightbox({ images, startAt, onClose }: {
  images: readonly CaseImage[];
  startAt: number;
  onClose: () => void;
}) {
  const { language, t } = useLanguage();
  const [index, setIndex] = useState(startAt);
  const dialog = useRef<HTMLDialogElement>(null);
  const gesture = useRef<{ id: number; x: number; y: number } | null>(null);
  const rtl = language === 'ar';
  const image = images[index];

  useEffect(() => {
    const element = dialog.current;
    const previouslyFocused = document.activeElement;
    const oldOverflow = document.body.style.overflow;
    element?.showModal();
    document.body.style.overflow = 'hidden';
    return () => {
      element?.close();
      document.body.style.overflow = oldOverflow;
      if (previouslyFocused instanceof HTMLElement) previouslyFocused.focus({ preventScroll: true });
    };
  }, []);

  function move(amount: number) {
    setIndex(current => (current + amount + images.length) % images.length);
  }

  function beginSwipe(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== 'touch') return;
    gesture.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function finishSwipe(event: PointerEvent<HTMLDivElement>) {
    const start = gesture.current;
    gesture.current = null;
    if (!start || start.id !== event.pointerId) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (Math.abs(dx) >= 44 && Math.abs(dx) > Math.abs(dy) * 1.25) move(Math.sign(-dx) * (rtl ? -1 : 1));
  }

  const PreviousArrow = rtl ? ArrowRight : ArrowLeft;
  const NextArrow = rtl ? ArrowLeft : ArrowRight;

  return (
    <dialog
      className="case-lightbox"
      ref={dialog}
      aria-labelledby="case-lightbox-title"
      onCancel={event => {
        event.preventDefault();
        onClose();
      }}
      onClick={event => {
        if (event.target === event.currentTarget) onClose();
      }}
      onKeyDown={event => {
        if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
        event.preventDefault();
        move((event.key === 'ArrowRight' ? 1 : -1) * (rtl ? -1 : 1));
      }}
    >
      <div className="case-lightbox-panel">
        <header className="case-lightbox-bar">
          <div aria-live="polite">
            <h2 id="case-lightbox-title">{t(...image.title)}</h2>
            <span><bdi>{index + 1} / {images.length}</bdi></span>
          </div>
          <button type="button" aria-label={t('Close image', 'أغلق الصورة')} onClick={onClose}><X size={21} /></button>
        </header>
        <div
          className="case-lightbox-media"
          onPointerDown={beginSwipe}
          onPointerUp={finishSwipe}
          onPointerCancel={() => { gesture.current = null; }}
        >
          <img key={image.src} src={image.src} width={image.width} height={image.height} alt={t(...image.title)} decoding="async" draggable={false} />
        </div>
        {images.length > 1 && <div className="case-lightbox-controls">
          <button type="button" onClick={() => move(-1)}><PreviousArrow size={18} />{t('Previous', 'السابق')}</button>
          <button type="button" onClick={() => move(1)}>{t('Next', 'التالي')}<NextArrow size={18} /></button>
        </div>}
      </div>
    </dialog>
  );
}
