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
      'Released in Syria, Souq Alsham is an Arabic-first marketplace for browsing and posting classified ads. Sellers can return to unfinished ads with photos intact, and buyers can keep reading while listings refresh.',
      'سوق الشام منصّة إعلانات مبوّبة منشورة في سوريا، صُمّمت بالعربية أولاً لتصفّح الإعلانات ونشرها. يستعيد البائع مسودّة إعلانه بصورها ويتابع المشتري القراءة أثناء تحديث الإعلانات.',
    ],
  },
  'pocket-shop': {
    title: ['Pocket Shop', 'بوكيت شوب'],
    intro: [
      'Pocket Shop was a university team project. I built the entire React storefront and admin dashboard, the shared MySQL database and product discovery features. I contributed to the Flutter app.',
      'كان Pocket Shop مشروعاً جامعياً جماعياً. بنيت المتجر ولوحة الإدارة بالكامل باستخدام React وقاعدة بيانات MySQL المشتركة وميزات اكتشاف المنتجات. وساهمت في تطوير تطبيق Flutter.',
    ],
  },
  lafah: {
    title: ['Lafah', 'لفّة'],
    intro: [
      'Archived · I helped develop Lafah, a bilingual React and Laravel marketplace. Multiple stores listed their products while it operated. The platform was discontinued for financial reasons and its backend is offline.',
      'مؤرشف · شاركت في تطوير لفّة، سوق بالعربية والإنجليزية مبني باستخدام React وLaravel. عرضت عدة متاجر منتجاتها عليه قبل أن يتوقف لأسباب مالية. لم يعد النظام الخلفي يعمل.',
    ],
  },
} as const;

export type FeaturedCaseSlug = keyof typeof featuredCaseCopy;

export function isFeaturedCase(slug: string): slug is FeaturedCaseSlug {
  return Object.hasOwn(featuredCaseCopy, slug);
}
