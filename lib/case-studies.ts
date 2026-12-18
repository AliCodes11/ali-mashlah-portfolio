export type CaseLanguagePair = readonly [english: string, arabic: string];

export type CaseImage = {
  src: string;
  title: CaseLanguagePair;
  width: number;
  height: number;
};

export const souqLinks = [
  { href: 'https://souq-alsham.com/', label: ['Website', 'الموقع'] },
  { href: 'https://play.google.com/store/apps/details?id=com.souqalsham.souq_alsham', label: ['Google Play', 'Google Play'] },
  { href: 'https://apps.apple.com/app/id6817563133', label: ['App Store', 'App Store'] },
] as const;

export const souqScreens = [
  { src: '/images/souq-alsham/home.webp', title: ['Home', 'الرئيسية'], width: 630, height: 1400 },
  { src: '/images/souq-alsham/categories.webp', title: ['Categories', 'التصنيفات'], width: 648, height: 1440 },
  { src: '/images/souq-alsham/search.webp', title: ['Search', 'البحث'], width: 630, height: 1400 },
  { src: '/images/souq-alsham/map.webp', title: ['Map', 'الخريطة'], width: 716, height: 1400 },
  { src: '/images/souq-alsham/listing.webp', title: ['Listing details', 'تفاصيل الإعلان'], width: 648, height: 1440 },
  { src: '/images/souq-alsham/publish.webp', title: ['Publish', 'نشر إعلان'], width: 630, height: 1400 },
] as const satisfies readonly CaseImage[];

export const featuredCaseCopy = {
  'souq-alsham': {
    title: ['Souq Alsham', 'سوق الشام'],
    intro: [
      'I built the complete frontend and Telegram bot for Souq Alsham, an Arabic-first classifieds marketplace serving Syria. I also contributed to the backend.',
      'طوّرت الواجهة الأمامية بالكامل وبوت تيليغرام لسوق الشام، منصّة إعلانات مبوّبة بالعربية تخدم سوريا. وشاركت أيضاً في تطوير النظام الخلفي.',
    ],
  },
  'pocket-shop': {
    title: ['Pocket Shop', 'بوكيت شوب'],
    intro: [
      'A connected e-commerce platform with a web storefront, mobile application and administration dashboard. I contributed to the backend as part of the development team.',
      'منصة تجارة إلكترونية تضم متجراً إلكترونياً وتطبيقاً للهاتف ولوحة تحكم إدارية. شاركت في تطوير النظام الخلفي ضمن فريق التطوير.',
    ],
  },
  lafah: {
    title: ['Lafah', 'لفّة'],
    intro: [
      'An Arabic and English marketplace where buyers discover stores, browse products and place orders. Vendors manage their catalogs from a dedicated workspace.',
      'سوق بالعربية والإنجليزية لاكتشاف المتاجر وتصفّح المنتجات وتقديم الطلبات. وللبائعين مساحة عمل مخصّصة لإدارة منتجاتهم.',
    ],
  },
} as const;

export type FeaturedCaseSlug = keyof typeof featuredCaseCopy;

export function isFeaturedCase(slug: string): slug is FeaturedCaseSlug {
  return Object.hasOwn(featuredCaseCopy, slug);
}
