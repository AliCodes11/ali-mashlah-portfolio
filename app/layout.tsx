import type { Metadata } from 'next';
import { LanguageProvider } from '@/lib/language';
import { site } from '@/lib/site';
import './globals.css';
import './portfolio.css';

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: site.name,
  description: site.description,
  authors: [{ name: 'Ali Mashlah' }],
  icons: { icon: '/brand.svg' },
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website', title: site.name, description: site.description, siteName: 'Ali Mashlah',
    images: [{ url: '/og-home.jpg', width: 1200, height: 630, alt: site.name }],
  },
  twitter: { card: 'summary_large_image', title: site.name, description: site.description, images: ['/og-home.jpg'] },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" dir="ltr" className="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: `try {
          const lang = new URLSearchParams(location.search).get('lang');
          if (lang === 'ar' || (lang !== 'en' && localStorage.getItem('ali-portfolio-language') === 'ar')) {
            document.documentElement.dir = 'rtl';
          }
        } catch {}` }} />
      </head>
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
          '@context': 'https://schema.org', '@type': 'Person', name: 'Ali Mashlah',
          alternateName: 'علي مشلح', url: site.url, email: site.email, jobTitle: 'Full-Stack Developer',
          telephone: site.phone,
          address: { '@type': 'PostalAddress', addressLocality: 'Damascus', addressCountry: 'SY' },
          affiliation: { '@type': 'CollegeOrUniversity', name: 'Damascus University' },
          sameAs: [site.github],
        }).replace(/</g, '\u003c') }} />
        <LanguageProvider>{children}</LanguageProvider>
      </body>
    </html>
  );
}
