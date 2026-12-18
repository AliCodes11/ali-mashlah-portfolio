import type { Metadata } from 'next';
import { NoorConfigurator } from './noor-configurator';
import './noor.css';

export const metadata: Metadata = {
  title: 'NOOR — Qamar Table Lamp | Ali Mashlah',
  description: 'Explore a concept lighting collection in 3D. Choose a finish, adjust the light and generate a sample quote.',
  alternates: { canonical: '/demos/noor' },
  openGraph: {
    title: 'NOOR — Qamar Table Lamp',
    description: 'An interactive lighting concept with three finishes and configurable illumination.',
    images: [{ url: '/images/concepts/noor.webp', width: 811, height: 610, alt: 'The Qamar lamp in brushed brass' }],
  },
};

export default function NoorPage() {
  return <NoorConfigurator />;
}

