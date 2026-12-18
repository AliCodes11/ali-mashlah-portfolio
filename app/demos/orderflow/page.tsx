import type { Metadata } from 'next';
import { OrderFlow } from './orderflow';
import './orderflow.css';

export const metadata: Metadata = {
  title: 'OrderFlow · Ali Mashlah',
  description: 'Try a retail operations dashboard with editable inventory and an interactive order lifecycle.',
  alternates: { canonical: '/demos/orderflow' },
  openGraph: { images: [{ url: '/share/orderflow.jpg', width: 1200, height: 630, alt: 'OrderFlow dashboard' }] },
};

export default function OrderFlowPage() {
  return <OrderFlow/>;
}
