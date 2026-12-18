'use client';

import { useLanguage } from '@/lib/language';
import { PortfolioHeader } from './portfolio-header';
import { ProjectCatalog } from './project-catalog';

export function ProjectsPage() {
  const { t } = useLanguage();
  return <div className="pf">
    <a className="skip-link" href="#project-collection">{t('Skip to content','انتقل إلى المحتوى')}</a>
    <PortfolioHeader/>
    <main className="pf-wrap pf-all-projects" id="project-collection">
      <h1>{t('Projects', 'المشاريع')}<span>.</span></h1>
      <ProjectCatalog/>
    </main>
  </div>;
}
