import type { Metadata } from 'next';
import { ProjectsPage } from '@/components/projects-page';

export const metadata: Metadata = {
  title: 'Projects · Ali Mashlah',
  description: 'Featured products, functional demos, and commercial interface concepts by Ali Mashlah.',
  alternates: { canonical: '/projects' },
};

export default function Page() { return <ProjectsPage />; }
