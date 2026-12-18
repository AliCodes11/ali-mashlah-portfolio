'use client';

import { useState } from 'react';
import { ArrowUpRight, Boxes, CarFront, Building2, ListChecks } from 'lucide-react';
import { useLanguage } from '@/lib/language';
import { concepts } from '@/lib/concepts';
import { studioProjects } from '@/lib/studio-projects';

const filters = [
  ['all','All','الكل'], ['featured','Featured','مختارة'], ['web','Web','ويب'], ['mobile','Mobile','جوال'],
  ['dashboard','Dashboards','لوحات إدارة'], ['graphics','3D','ثلاثية الأبعاد'], ['concept','Concepts','مشاريع تصوّرية'],
] as const;
type Filter = typeof filters[number][0];
type CatalogProject = {
  slug: string; href: string; title: string; ar: string; type: string; typeAr: string;
  cover: string; filters: Filter[];
};

const engineering: CatalogProject[] = [
  { slug: 'orderflow', href: '/demos/orderflow', title: 'OrderFlow', ar: 'OrderFlow', type: 'Retail operations demo', typeAr: 'تجربة لإدارة المتاجر', cover: '/images/demos/orderflow.webp', filters: ['web','dashboard'] },
  { slug: 'newtons-cradle', href: '/work/newtons-cradle', title: 'Newton’s Cradle', ar: 'مهد نيوتن', type: 'Interactive physics', typeAr: 'فيزياء تفاعلية', cover: '/images/demos/newtons-cradle.webp', filters: ['graphics','web'] },
  { slug: 'apartment-booking', href: '/work/apartment-booking', title: 'Apartment Booking', ar: 'حجز الشقق', type: 'Flutter application', typeAr: 'تطبيق Flutter', cover: '/share/apartment-booking.jpg', filters: ['mobile'] },
  { slug: 'inventory-management', href: '/work/inventory-management', title: 'Production & Inventory', ar: 'الإنتاج والمخزون', type: 'Desktop application', typeAr: 'تطبيق سطح مكتب', cover: '/share/inventory-management.jpg', filters: ['dashboard'] },
  { slug: 'car-dealership', href: '/work/car-dealership', title: 'OpenGL Car Dealership', ar: 'معرض سيارات OpenGL', type: 'Graphics experiment', typeAr: 'تجربة رسوميات', cover: '/share/car-dealership.jpg', filters: ['graphics'] },
  { slug: 'chores-app', href: '/work/chores-app', title: 'Chores App', ar: 'تطبيق المهام المنزلية', type: 'Flutter application', typeAr: 'تطبيق Flutter', cover: '/share/chores-app.jpg', filters: ['mobile'] },
];

const catalog: CatalogProject[] = [
  ...studioProjects.map((item): CatalogProject => ({
    slug: item.slug, href: `/work/${item.slug}`, title: item.title, ar: item.titleAr,
    type: item.category, typeAr: item.categoryAr, cover: item.cover,
    filters: item.slug === 'pocket-shop' ? ['featured','web','mobile','dashboard'] : ['featured','web','mobile'],
  })),
  ...engineering.slice(0,2),
  ...concepts.map((item): CatalogProject => ({
    slug: item.slug, href: `/concepts/${item.slug}`, title: item.title, ar: item.title,
    type: item.type, typeAr: item.typeAr,
    cover: 'cover' in item && typeof item.cover === 'string' ? item.cover : `/share/${item.slug}.jpg`,
    filters: item.slug === 'signal-lab' ? ['web'] : [
      'concept', 'web',
      ...(['athletica','rihla','medora'].includes(item.slug) ? ['mobile' as const] : []),
      ...(['madar','dinar','sifr','afaq'].includes(item.slug) ? ['dashboard' as const] : []),
    ],
  })),
  ...engineering.slice(2),
];
const diagrams: Record<string, typeof Boxes> = {
  'apartment-booking': Building2, 'inventory-management': Boxes,
  'car-dealership': CarFront, 'chores-app': ListChecks,
};

function Cover({ item }: { item: CatalogProject }) {
  const Drawing = diagrams[item.slug];
  if (!Drawing) return <img src={item.cover} alt="" width="1200" height="800" loading="lazy" decoding="async"/>;
  return <div className="pf-diagram" aria-hidden="true">
    <Drawing size={132} strokeWidth={.85}/>
  </div>;
}

const selected = ['orderflow','bayt','newtons-cradle','signal-lab','naseem','madar'];

export function ProjectCatalog({ curated = false }: { curated?: boolean }) {
  const { t } = useLanguage();
  const [filter, setFilter] = useState<Filter>('all');
  const projects = curated
    ? selected.flatMap(slug => catalog.find(item => item.slug === slug) ?? [])
    : catalog.filter(item => filter === 'all' || item.filters.includes(filter));
  return <div className="pf-catalog">
    {!curated && <div className="pf-catalog-controls">
      <div className="pf-filters" aria-label={t('Filter projects','تصفية المشاريع')}>
        {filters.map(([id,en,ar]) => <button key={id} type="button" aria-pressed={id === filter} onClick={() => setFilter(id)}>{t(en,ar)}</button>)}
      </div>
      <output>{projects.length} {t('projects','مشاريع')}</output>
    </div>}
    <ul className="pf-catalog-grid" data-curated={curated}>
      {projects.map(item => <li key={item.slug}>
        <a href={item.href} className="pf-project" aria-label={t(`Open ${item.title}`, `افتح ${item.ar}`)}>
          <div className="pf-project-art">
            <Cover item={item}/>
            <span className="pf-project-arrow"><ArrowUpRight size={20}/></span>
          </div>
          <div className="pf-project-caption">
            <h3>{t(item.title,item.ar)}</h3>
            <p>{t(item.type,item.typeAr)}{item.filters.includes('concept') && <span> · {t('Concept','مشروع تصوّري')}</span>}</p>
          </div>
        </a>
      </li>)}
    </ul>
  </div>;
}
