import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { concepts } from '@/lib/concepts';
import { ConceptGallery } from './concept-gallery';
import './concepts.css';

type Params = { params: Promise<{ slug: string }> };
export function generateStaticParams() { return concepts.map(({ slug }) => ({ slug })); }
export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const item = concepts.find(concept => concept.slug === slug);
  if (!item) return {};
  return {
    title: `${item.title} · Ali Mashlah`,
    description: item.description,
    alternates: { canonical: `/concepts/${slug}` },
    openGraph: { images: [{ url: item.og, width: 1200, height: 630, alt: item.title }] },
  };
}

export default async function ConceptPage({ params }: Params) {
  const { slug } = await params;
  const index = concepts.findIndex(concept => concept.slug === slug);
  if (index < 0) notFound();
  return <ConceptGallery item={concepts[index]} next={concepts[(index + 1) % concepts.length]}/>;
}
