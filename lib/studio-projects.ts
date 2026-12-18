export const studioProjects = [
  {
    slug: 'souq-alsham', title: 'Souq Alsham', titleAr: 'سوق الشام', category: 'Classifieds marketplace', categoryAr: 'منصّة إعلانات مبوّبة',
    status: 'Released · Featured product', statusAr: 'منتج منشور · مشروع مميّز',
    description: 'I built the complete frontend and Telegram bot for this Arabic-first classifieds marketplace serving Syria. I also contributed to the backend.',
    descriptionAr: 'طوّرت الواجهة بالكامل وبوت تيليغرام لسوق الشام، منصّة إعلانات مبوّبة عربية تخدم سوريا. كما ساهمت في تطوير النظام الخلفي.',
    cover: '/images/studio/souq.webp',
    views: [
      { title: 'Home', ar: 'الرئيسية', src: '/images/souq-alsham/home.webp' },
      { title: 'Search', ar: 'البحث', src: '/images/souq-alsham/search.webp' },
      { title: 'Map', ar: 'الخريطة', src: '/images/souq-alsham/map.webp' },
      { title: 'Listing', ar: 'تفاصيل الإعلان', src: '/images/souq-alsham/listing.webp' },
      { title: 'Publish', ar: 'نشر إعلان', src: '/images/souq-alsham/publish.webp' },
    ],
  },
  {
    slug: 'lafah', title: 'Lafah', titleAr: 'لفّة', category: 'Multi-vendor marketplace', categoryAr: 'سوق متعدّد المتاجر',
    status: 'Archived product', statusAr: 'منتج مؤرشف',
    description: 'I helped build this Arabic and English marketplace with React and Laravel. Independent stores listed products and managed orders through a vendor dashboard.',
    descriptionAr: 'شاركت في تطوير هذا السوق بالعربية والإنجليزية باستخدام React وLaravel. عرضت متاجر مستقلة منتجاتها وأدارت الطلبات عبر لوحة البائع.',
    cover: '/images/studio/lafah.webp',
    views: [
      { title: 'Storefront', ar: 'واجهة السوق', src: '/images/studio/lafah-desktop.webp' },
    ],
  },
  {
    slug: 'pocket-shop', title: 'Pocket Shop', titleAr: 'Pocket Shop', category: 'E-commerce', categoryAr: 'تجارة إلكترونية',
    status: 'University team project', statusAr: 'مشروع جامعي جماعي',
    description: 'I built the React storefront and admin dashboard, the shared MySQL database and personalized product search. I also contributed to the Flutter app.',
    descriptionAr: 'بنيت المتجر ولوحة الإدارة باستخدام React وقاعدة بيانات MySQL المشتركة والبحث المخصّص عن المنتجات. وساهمت في تطبيق Flutter.',
    cover: '/images/studio/pocket.webp',
    views: [
      { title: 'Storefront', ar: 'المتجر', src: '/images/studio/pocket-desktop.webp' },
      { title: 'Mobile app', ar: 'تطبيق الهاتف', src: '/images/concepts/pocket-mobile.webp' },
      { title: 'Dashboard', ar: 'لوحة الإدارة', src: '/images/studio/pocket-admin.webp' },
    ],
  },
] as const;

export type StudioProject = typeof studioProjects[number];

