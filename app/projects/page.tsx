import type { Metadata } from 'next';
import { ProjectsPage } from '@/components/projects-page';

const title = 'Projects · Ali Mashlah';
const description = 'Explore Souq Alsham, the archived Lafah marketplace, university projects, technical work and interactive experiments by Ali Mashlah.';

export const metadata: Metadata = {
  title, description,
  openGraph: { title, description, images: ['/og-home.jpg'] },
  twitter: { card: 'summary_large_image', title, description, images: ['/og-home.jpg'] },
  alternates: { canonical: '/projects' },
};

export default function Page() { return <ProjectsPage />; }
