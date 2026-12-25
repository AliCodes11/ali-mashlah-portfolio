import { studioProjects } from '@/lib/studio-projects';
import type { StudioInput } from './studio-renderer';

const ease = (value: number) => {
  const t = Math.min(1, Math.max(0, value));
  return t * t * (3 - 2 * t);
};

// Keep screenshot pixels in browser image layers. Only move the frames during scroll.
export function createStudio(host: HTMLElement, ready: () => void, fail: () => void) {
  const root = document.createElement('div');
  root.className = 'mobile-studio';
  host.appendChild(root);
  const [souq, lafah, pocket] = studioProjects;
  let visible = true;
  let active = true;
  let started = false;
  let input: StudioInput;
  let lastProgress = -1;
  let lastView = -1;
  let lastFocus = -1;

  function layer(kind: string) {
    const frame = document.createElement('div');
    frame.className = 'device-layer ' + kind;
    root.appendChild(frame);
    let source = '';
    function load(src: string) {
      if (source === src) return;
      source = src;
      const image = new Image();
      image.alt = '';
      image.decoding = 'async';
      image.src = src;
      image.decode().then(() => {
        if (!active || source !== src) return;
        if (frame.childElementCount) image.animate([{ opacity: .55 }, { opacity: 1 }], 150);
        frame.replaceChildren(image);
        if (!started && Number(frame.style.opacity) > 0 && kind !== 'float-card' && kind !== 'float-search') {
          started = true;
          ready();
        }
      }).catch(() => {
        if (active && source === src && !started && Number(frame.style.opacity) > 0) fail();
      });
    }
    function pose(x: number, y: number, scale: number, angle: number, opacity: number) {
      frame.style.opacity = String(opacity);
      if (opacity === 0) return;
      frame.style.transform = `translate3d(${x - 50}%,${y - 50}%,0) rotate(${angle}deg) scale(${scale})`;
    }
    return { frame, load, pose };
  }

  const left = layer('handset');
  const right = layer('handset');
  const center = layer('handset');
  const listing = layer('float-card');
  const search = layer('float-search');
  const market = layer('monitor');
  const marketPhone = layer('handset');
  const store = layer('monitor');
  const dashboard = layer('monitor');
  const phone = layer('handset');

  function paint() {
    if (!input || !visible || !active) return;
    const { progress: p, pointerX, pointerY, selection } = input;
    root.style.transform = pointerX || pointerY
      ? `perspective(900px) rotateY(${pointerX * 9}deg) rotateX(${-pointerY * 6}deg)` : 'none';
    const [view, , focus] = selection;
    if (p === lastProgress && lastView === view * 3 + focus) return;
    lastView = view * 3 + focus;
    lastProgress = p;
    const open = ease(p / .72);
    const exit = ease((p - 1) / .78);
    const enter = ease((p - 1.22) / .78);
    const away = ease((p - 2) / .78);
    const arrive = ease((p - 2.22) / .78);
    const spread = open * (1 - exit);
    left.pose(-104 * spread, 3, .64 + .09 * spread, -4 * spread, spread);
    right.pose(104 * spread, 3, .64 + .09 * spread, 4 * spread, spread);
    center.pose(-36 * exit, -5 * exit, 1 - .16 * exit, -10 * (1 - open) - 5 * exit, 1 - exit);
    const cards = 1 - ease(p / .42);
    listing.pose(-82 - 25 * open, 56, 1, 5, cards);
    search.pose(62 + 20 * open, -165, 1, -4, cards);
    const marketOpacity = enter * (1 - away);
    market.pose(22 * (1 - enter) - 22 * away, -4, .94 + .06 * marketOpacity, 0, marketOpacity);
    marketPhone.pose(103 + 30 * (1 - marketOpacity), 15, .55, 3, marketOpacity);
    const mobile = focus === 1;
    const admin = focus === 2;
    if (focus !== lastFocus) {
      for (const item of [store, dashboard, phone]) {
        item.frame.style.transition = lastFocus < 0 ? '' : 'transform 260ms cubic-bezier(.2,.7,.25,1)';
      }
      lastFocus = focus;
    }
    if (p < 3) {
      for (const item of [store, dashboard, phone]) item.frame.style.transition = '';
    }
    store.frame.style.zIndex = focus === 0 ? '2' : '0';
    dashboard.frame.style.zIndex = admin ? '2' : '0';
    phone.frame.style.zIndex = mobile ? '3' : '2';
    store.pose((mobile ? -14 : -6) + 22 * (1 - arrive), admin ? 20 : 6, focus === 0 ? .87 : .64, 0, arrive);
    dashboard.pose((admin ? -4 : 16) + 18 * (1 - arrive), admin ? 0 : -27, admin ? .9 : .58, 0, arrive);
    phone.pose(mobile ? 0 : 104, mobile ? 0 : 15, mobile ? 1 : .53, mobile ? 0 : 3, arrive);

    if (p < 1.78) center.load(souq.views[view].src);
    if (p < 1) {
      listing.load('/images/studio/listing.webp');
      search.load('/images/studio/search.webp');
    }
    if (p > .01 && p < 1.78) {
      left.load(souq.views[view === 1 ? 0 : 1].src);
      right.load(souq.views[view === 2 ? 3 : 2].src);
    }
    if (p > .85 && p < 2.78) {
      market.load(lafah.views[0].src);
      marketPhone.load('/images/lafah/mobile.webp');
    }
    if (p > 1.85) {
      store.load(pocket.views[0].src);
      dashboard.load(pocket.views[2].src);
      phone.load(pocket.views[1].src);
    }
  }

  return {
    update(next: StudioInput) { input = next; paint(); },
    setVisible(value: boolean) { visible = value; paint(); },
    dispose() { active = false; root.remove(); },
  };
}
