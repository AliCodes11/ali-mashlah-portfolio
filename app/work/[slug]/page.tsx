import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { projects } from '@/lib/projects';
import { ArchiveCaseStudy } from '@/components/archive-case-study';
import { isFeaturedCase } from '@/lib/case-studies';
import { FeaturedCaseStudy } from '@/components/featured-case-study';

export function generateStaticParams() { return projects.map(project => ({slug: project.slug})); }
export async function generateMetadata({params}: {params: Promise<{slug:string}>}): Promise<Metadata> {
  const {slug} = await params;
  const project = projects.find(item => item.slug === slug);
  if (!project) return { title: 'Project not found — Ali Mashlah' };
  const title = `${project.title} — Ali Mashlah`;
  const image = `/share/${slug}.jpg`;
  return {
    title,
    description: project.summary,
    alternates: { canonical: `/work/${project.slug}` },
    openGraph: { title, description: project.summary, images: [{ url: image, alt: project.title }] },
    twitter: { card: 'summary_large_image', title, description: project.summary, images: [image] },
  };
}
export default async function ProjectPage({params}: {params:Promise<{slug:string}>}) {
  const {slug} = await params;
  const project = projects.find(item => item.slug === slug);
  if (!project) notFound();
  const nextProject = projects[(projects.indexOf(project)+1)%projects.length];
  if (isFeaturedCase(slug)) return <FeaturedCaseStudy slug={slug} project={project} next={nextProject} />;
  return <ArchiveCaseStudy project={project} next={nextProject} />;
}
