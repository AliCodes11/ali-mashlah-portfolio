import { readFile } from 'node:fs/promises';

const css = await readFile(new URL('./screens.css', import.meta.url), 'utf8');
const icons = ['◇','▦','◎','≋','↗','✦'];
const names = { bayt:'Bayt', tablely:'Tablely', medora:'Medora', sifr:'Sifr', rihla:'Rihla', dinar:'Dinar', athletica:'Athletica', madar:'Madar', kayan:'Kayan', naseem:'Naseem', afaq:'Afaq', circuit:'Circuit' };

export const photo = (slug, props = '') => `<div class="photo ${props}"><img src="IMAGE_${slug}" alt=""></div>`;
export const line = `<div class="sep"></div>`;
export const chip = text => `<span class="chip">${text}</span>`;
export const tag = text => `<span class="tag">${text}</span>`;
export const button = text => `<span class="btn">${text}</span>`;
export const field = (label,value) => `<div class="field"><small>${label}</small><strong>${value}</strong></div>`;
export const stack = html => `<div class="stack">${html}</div>`;
export const panel = html => `<div class="panel">${html}</div>`;
export const cols = (...html) => `<div class="cols">${html.join('')}</div>`;
export const three = (...html) => `<div class="three">${html.join('')}</div>`;
export const eyebrow = text => `<p class="ey">${text}</p>`;
export const sub = text => `<p class="sub">${text}</p>`;
export const heading = (ey, title, description = '') => `${eyebrow(ey)}<h1 class="big">${title}</h1>${description ? sub(description) : ''}`;
export const details = items => `<div class="meta-grid">${items.map(([label,value]) => `<div><small>${label}</small><strong>${value}</strong></div>`).join('')}</div>`;
export const rows = entries => entries.map(([label, hint, value]) => `<div class="row"><div><strong>${label}</strong>${hint ? `<br><small>${hint}</small>` : ''}</div>${value ? `<strong>${value}</strong>` : ''}</div>`).join('');
export const stats = items => three(...items.map(([label,value,hint]) => panel(`<div class="stat"><small>${label}</small><strong class="number">${value}</strong><small>${hint}</small></div>`)));
export const table = (heads, data) => `<table><thead><tr>${heads.map(value => '<th>'+value+'</th>').join('')}</tr></thead><tbody>${data.map(row => '<tr>'+row.map(value => '<td>'+value+'</td>').join('')+'</tr>').join('')}</tbody></table>`;
export const filter = (...labels) => `<div class="toolbar">${labels.map((value,index) => index === 0 ? chip(value) : tag(value)).join('')}</div>`;
export const checklist = labels => `<div class="checklist">${labels.map(([label,description],i) => `<div><span class="step-dot">${i+1}</span><div><strong>${label}</strong><br><small class="quiet">${description}</small></div></div>`).join('')}</div>`;
export const graph = (values, labels = ['MON','TUE','WED','THU','FRI','SAT','SUN']) => `<div class="chart">${values.map(value => `<i style="--h:${value}%"></i>`).join('')}</div><div class="axis">${labels.map(label => `<span>${label}</span>`).join('')}</div>`;
export const spark = (points, labels = ['JUL','AUG','SEP','OCT','NOV','DEC']) => `<div class="spark"><svg viewBox="0 0 640 156" preserveAspectRatio="none"><path d="M0 25H640M0 60H640M0 95H640M0 130H640" stroke="var(--line)" fill="none"/><path d="${points} L640 156 L0 156Z" fill="var(--wash)"/><path d="${points}" stroke="var(--acc)" stroke-width="3" fill="none" vector-effect="non-scaling-stroke"/></svg><div class="axis">${labels.map(label => `<span>${label}</span>`).join('')}</div></div>`;

export function brand(slug) { return `<b class="brand"><i aria-hidden="true">${['◈','✳','✚','◎','↗','◒','▱','◉','▧','◇','✦','↯'][Object.keys(names).indexOf(slug)]}</i>${names[slug]}</b>`; }
export function site(slug, links, right, html) {
  return `<header class="sitebar">${brand(slug)}<nav>${links.map(label => `<span>${label}</span>`).join('')}</nav><small>${right}</small></header>${html}`;
}
export function app(slug, links, section, html, initials, account) {
  return `<div class="app"><aside class="side">${brand(slug)}<nav>${links.map((label,i) => `<span ${section === label ? 'aria-current="page"' : ''}><b>${icons[i]}</b>${label}</span>`).join('')}</nav><div class="profile"><i class="avatar">${initials}</i><span>${account}</span></div></aside><main class="main"><div class="topline"><span>${section}</span><span>${account}</span></div>${html}</main></div>`;
}
export function hero(slug, ey, title, description, action) {
  return `<section class="hero-photo">${photo(slug,'overlay')}<div class="hero-words">${eyebrow(ey)}<h1 class="hero-title">${title}</h1>${sub(description)}${button(action)}</div></section>`;
}
export function map(labels, route = false) {
  const horizontal = Array.from({length:11}, (_,i) => `M0 ${30+i*46} C180 ${-22+i*47} 322 ${82+i*42} 640 ${14+i*46}`).join(' ');
  const vertical = Array.from({length:13}, (_,i) => `M${16+i*51} 0 Q${42+i*49} 185 ${i*57-34} 530`).join(' ');
  return `<div class="map"><svg viewBox="0 0 640 530" preserveAspectRatio="xMidYMid slice"><rect width="640" height="530" fill="#e9e9df"/><path d="M427 0 C370 136 470 192 430 280 S530 404 487 530 H640 V0Z" fill="#cadddd"/><path d="M102 142 201 131 231 204 125 230Z M257 380 333 340 353 416 281 465Z M533 57 627 28 620 180 536 161Z" fill="#d3dfcb"/><path d="${horizontal} ${vertical}" fill="none" stroke="#fffdf7" stroke-width="4"/><path d="M0 205 C175 30 314 302 640 254 M35 530 Q163 281 401 1 M330 530 Q376 341 640 377" fill="none" stroke="#faf7ea" stroke-width="13"/>${route ? '<path d="M115 396 C122 329 156 255 247 277 S345 315 382 259 L434 159 500 135" fill="none" stroke="#208a96" stroke-width="7" stroke-linecap="round"/><path d="M115 396 C122 329 156 255 247 277 S345 315 382 259 L434 159 500 135" fill="none" stroke="#5dd8d2" stroke-width="2" stroke-linecap="round"/>' : ''}</svg>${labels.map(([text,x,y]) => `<span class="marker" style="--x:${x}%;--y:${y}%">${text}</span>`).join('')}<span class="tag">${route ? 'Riyadh · Central' : 'Dubai · Central'}</span></div>`;
}
export function render(slug, scene, html, images) {
  const data = html.replace(/IMAGE_([a-z]+)(?:_(\w+))?/g, (_, key, variant) => images[variant ? key+'_'+variant : key] ?? images[key] ?? '');
  return `<!doctype html><html lang="en"><meta charset="utf-8"><title>${names[slug]} — ${scene}</title><style>${css}</style><body class="${slug}">${data}</body></html>`;
}
