'use client';

import { useState } from 'react';
import { Maximize2 } from 'lucide-react';
import { useLanguage } from '@/lib/language';
import type { CaseImage, CaseLanguagePair } from '@/lib/case-studies';
import { CaseLightbox } from '@/components/case-lightbox';

const surfaces = {
  web: {
    title: ['Storefront', 'متجر الويب'],
    dimensions: [1440, 1000],
    screens: [
      ['storefront-home', 'Storefront home', 'واجهة المتجر'],
      ['product-catalog', 'Product catalog', 'كتالوج المنتجات'],
      ['product-details', 'Product details', 'تفاصيل المنتج'],
      ['shopping-cart', 'Shopping cart', 'سلة التسوّق'],
      ['checkout', 'Checkout', 'إتمام الشراء'],
      ['order-success', 'Order confirmation', 'تأكيد الطلب'],
      ['order-tracking', 'Order tracking', 'تتبّع الطلب'],
      ['customer-favorites', 'Customer favorites', 'المفضّلة'],
      ['customer-wishlist', 'Restock wishlist', 'قائمة الرغبات'],
      ['customer-profile', 'Customer profile', 'الملف الشخصي'],
      ['customer-login', 'Customer sign in', 'تسجيل دخول العميل'],
      ['customer-register', 'Customer registration', 'إنشاء حساب عميل'],
    ],
  },
  mobile: {
    title: ['Mobile app', 'تطبيق الهاتف'],
    dimensions: [412, 915],
    screens: [
      ['storefront-home', 'Mobile storefront', 'متجر الهاتف'],
      ['product-catalog', 'Mobile catalog', 'كتالوج الهاتف'],
      ['product-details', 'Product details', 'تفاصيل المنتج'],
      ['shopping-cart', 'Mobile cart', 'سلة التسوّق'],
      ['favorites-wishlist', 'Saved products', 'المنتجات المحفوظة'],
      ['order-history', 'Order history', 'سجل الطلبات'],
      ['customer-profile', 'Mobile profile', 'الملف الشخصي'],
      ['settings', 'Settings', 'إعدادات التطبيق'],
      ['customer-login', 'Mobile sign in', 'تسجيل الدخول'],
      ['onboarding', 'Onboarding', 'التعريف بالتطبيق'],
    ],
  },
  admin: {
    title: ['Dashboard', 'لوحة الإدارة'],
    dimensions: [1440, 1000],
    screens: [
      ['dashboard', 'Operations dashboard', 'لوحة العمليات'],
      ['products', 'Product management', 'إدارة المنتجات'],
      ['orders', 'Order management', 'إدارة الطلبات'],
      ['customers', 'Customer management', 'إدارة العملاء'],
      ['categories', 'Category management', 'إدارة التصنيفات'],
      ['coupons', 'Offers and coupons', 'العروض والقسائم'],
      ['admin-login', 'Admin sign in', 'دخول المشرف'],
    ],
  },
} as const satisfies Record<string, {
  title: CaseLanguagePair;
  dimensions: readonly [number, number];
  screens: readonly (readonly [string, string, string])[];
}>;

type Surface = keyof typeof surfaces;
const order: Surface[] = ['web', 'mobile', 'admin'];

export function PocketShowcase() {
  const { t } = useLanguage();
  const [surface, setSurface] = useState<Surface>('web');
  const [active, setActive] = useState<number | null>(null);
  const selected = surfaces[surface];
  const [width, height] = selected.dimensions;
  const images: CaseImage[] = selected.screens.map(([image, english, arabic]) => ({
    src: `/images/pocket-shop/${surface}/${image}.webp`,
    title: [english, arabic],
    width,
    height,
  }));

  return (
    <section className="case-pocket case-interfaces" id="interfaces" aria-labelledby="pocket-showcase-heading">
      <div className="case-pocket-heading">
        <h2 id="pocket-showcase-heading">{t('Screens', 'الواجهات')}</h2>
        <div className="case-pocket-filters" role="group" aria-label={t('Screen category', 'نوع الواجهة')}>
          {order.map(key => <button key={key} type="button" aria-pressed={surface === key} onClick={() => setSurface(key)}>
            {t(surfaces[key].title[0], surfaces[key].title[1])}
            <span aria-hidden="true">{surfaces[key].screens.length}</span>
          </button>)}
        </div>
      </div>
      <div className={`case-pocket-grid case-pocket-grid--${surface}`}>
        {images.map((image, index) => (
          <button type="button" className="case-screen-card" key={image.src} onClick={() => setActive(index)}>
            <span className="case-screen-image">
              <img src={image.src} width={image.width} height={image.height} alt="" loading="lazy" decoding="async" />
            </span>
            <span className="case-screen-title">{t(...image.title)} <Maximize2 size={16} aria-hidden="true" /></span>
          </button>
        ))}
      </div>
      <p className="case-caption">{t('The screenshots use development data.', 'تعرض اللقطات بيانات تجريبية خاصة بالتطوير.')}</p>
      {active !== null && <CaseLightbox images={images} startAt={active} onClose={() => setActive(null)} />}
    </section>
  );
}
