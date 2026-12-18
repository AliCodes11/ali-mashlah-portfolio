export const studioProjects = [
  {
    slug: 'souq-alsham', title: 'Souq Alsham', titleAr: 'سوق الشام', category: 'Classifieds marketplace', categoryAr: 'منصّة إعلانات مبوّبة',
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
    slug: 'pocket-shop', title: 'Pocket Shop', titleAr: 'Pocket Shop', category: 'E-commerce', categoryAr: 'تجارة إلكترونية',
    description: 'An e-commerce platform with a web storefront, mobile app, and administration dashboard. I contributed to the backend as part of the development team.',
    descriptionAr: 'منصّة تجارة إلكترونية تضم متجراً إلكترونياً وتطبيقاً للهاتف ولوحة تحكّم إدارية. شاركت في تطوير النظام الخلفي ضمن فريق التطوير.',
    cover: '/images/studio/pocket.webp',
    views: [
      { title: 'Storefront', ar: 'المتجر', src: '/images/studio/pocket-desktop.webp' },
      { title: 'Mobile app', ar: 'تطبيق الهاتف', src: '/images/concepts/pocket-mobile.webp' },
      { title: 'Dashboard', ar: 'لوحة الإدارة', src: '/images/studio/pocket-admin.webp' },
    ],
  },
  {
    slug: 'lafah', title: 'Lafah', titleAr: 'لفّة', category: 'Multi-vendor marketplace', categoryAr: 'سوق متعدّد المتاجر',
    description: 'A bilingual marketplace with a storefront for shoppers and dedicated tools for vendors to manage catalogs and orders.',
    descriptionAr: 'سوق ثنائي اللغة يجمع المتسوّقين والمتاجر، مع أدوات للبائعين لإدارة المنتجات والطلبات.',
    cover: '/images/studio/lafah.webp',
    views: [
      { title: 'Storefront', ar: 'واجهة السوق', src: '/images/studio/lafah-desktop.webp' },
    ],
  },
] as const;

export type StudioProject = typeof studioProjects[number];

