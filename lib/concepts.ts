export type ConceptScreen = { id: string; label: string; arabic: string; image: string };
export type Concept = {
  slug: string;
  title: string;
  description: string;
  arabic: string;
  type: string;
  typeAr: string;
  cover: string;
  og: string;
  screens?: ConceptScreen[];
  interactive?: boolean;
};

function project(
  slug: string, title: string, type: string, typeAr: string,
  description: string, arabic: string,
  screens: [id: string, label: string, arabic: string][],
  interactive = false,
): Concept {
  const base = `/images/visual-concepts/${slug}`;
  return {
    slug, title, type, typeAr, description, arabic, interactive,
    cover: `${base}/cover.webp`, og: `/share/${slug}-v2.jpg`,
    screens: screens.map(([id, label, name]) => ({ id, label, arabic: name, image: `${base}/${id}.webp` })),
  };
}

export const concepts: Concept[] = [
  project('bayt', 'Bayt', 'Real estate', 'عقارات',
    'A curated property search for Dubai and Abu Dhabi, with detailed listings and a map for comparing neighbourhoods.',
    'منصة للبحث عن العقارات في دبي وأبوظبي، تجمع بين تفاصيل العقار وخريطة تتيح المقارنة بين الأحياء.',
    [['discovery', 'Property discovery', 'استكشاف العقارات'], ['details', 'Property details', 'تفاصيل العقار'], ['map', 'Map view', 'عرض الخريطة']], true),
  project('tablely', 'Tablely', 'Restaurant reservations', 'حجوزات المطاعم',
    'A restaurant website and reservation experience for a Levantine dining room, from the seasonal menu to choosing a table.',
    'موقع وحجوزات لمطعم شامي، من قائمة الطعام الموسمية إلى اختيار الطاولة والموعد المناسب.',
    [['homepage', 'Restaurant homepage', 'الصفحة الرئيسية'], ['menu', 'Seasonal menu', 'القائمة الموسمية'], ['reservation', 'Reservation', 'حجز طاولة']], true),
  project('medora', 'Medora', 'Healthcare', 'رعاية صحية',
    'A patient portal for finding a specialist, booking a visit and keeping track of upcoming and past appointments.',
    'بوابة للمرضى تتيح البحث عن طبيب مختص، وحجز موعد، ومتابعة الزيارات السابقة والقادمة.',
    [['doctors', 'Doctor discovery', 'البحث عن طبيب'], ['booking', 'Appointment booking', 'حجز موعد'], ['dashboard', 'Patient dashboard', 'لوحة المريض']]),
  project('sifr', 'Sifr', 'Document analysis', 'تحليل المستندات',
    'A document workspace for uploading files, asking questions with source citations and turning findings into a structured brief.',
    'مساحة عمل لرفع المستندات وطرح الأسئلة مع مراجع من المصدر، ثم تنظيم النتائج في ملخص واضح.',
    [['upload', 'Document upload', 'رفع المستندات'], ['conversation', 'AI conversation', 'محادثة مع الذكاء الاصطناعي'], ['analysis', 'Analysis', 'تحليل المستند']]),
  project('rihla', 'Rihla', 'Travel', 'سفر',
    'A quiet travel discovery experience for finding distinctive places to stay and booking them at your own pace.',
    'تجربة سفر لاكتشاف أماكن إقامة مميّزة، والاطّلاع على تفاصيلها، واختيار الحجز بالوقت المناسب.',
    [['destinations', 'Destination exploration', 'استكشاف الوجهات'], ['hotel', 'Hotel details', 'تفاصيل الفندق'], ['booking', 'Booking', 'الحجز']]),
  project('dinar', 'Dinar', 'Finance', 'إدارة مالية',
    'A personal finance dashboard that brings account balances, transaction history and spending patterns into a single view.',
    'لوحة للإدارة المالية الشخصية تجمع أرصدة الحسابات وسجل المعاملات وأنماط الإنفاق في مكان واحد.',
    [['overview', 'Financial overview', 'نظرة مالية عامة'], ['transactions', 'Transactions', 'المعاملات'], ['analytics', 'Spending analytics', 'تحليل الإنفاق']]),
  project('athletica', 'Athletica', 'Fitness', 'لياقة',
    'A mobile training companion for planning sessions, checking exercise guidance and following progress across a training block.',
    'تطبيق تدريب للجوال يساعد على تخطيط الحصص ومراجعة التمارين ومتابعة التقدّم خلال البرنامج.',
    [['workouts', 'Workout plans', 'خطط التدريب'], ['exercise', 'Exercise details', 'تفاصيل التمرين'], ['progress', 'Training progress', 'التقدّم في التدريب']]),
  project('madar', 'Madar', 'Logistics', 'خدمات لوجستية',
    'A dispatch desk for monitoring deliveries, tracing a shipment and reviewing a driver’s route and remaining stops.',
    'لوحة تشغيل لمتابعة عمليات التوصيل، وتتبّع الشحنات، ومراجعة مسار السائق ومحطاته المتبقية.',
    [['dispatch', 'Delivery dashboard', 'لوحة التوصيل'], ['tracking', 'Shipment tracking', 'تتبّع الشحنة'], ['route', 'Route map', 'خريطة المسار']]),
  project('kayan', 'Kayan', 'Architecture', 'عمارة',
    'An architectural practice portfolio that pairs large-scale project photography with a concise project record and a simple inquiry page.',
    'موقع لمكتب معماري يجمع صور المشاريع كبيرة الحجم مع نبذة عن كل مشروع وصفحة استفسار مباشرة.',
    [['portfolio', 'Architecture portfolio', 'معرض الأعمال المعمارية'], ['details', 'Project details', 'تفاصيل المشروع'], ['contact', 'Contact', 'التواصل']]),
  project('naseem', 'Naseem', 'Luxury fragrance', 'عطور فاخرة',
    'An online fragrance shop with a curated collection, a product page built around notes and materials, and a compact checkout.',
    'متجر عطور يقدّم مجموعة مختارة، وصفحة منتج تركّز على النوتات والمكوّنات، وخطوات شراء مختصرة.',
    [['collection', 'Fragrance collection', 'مجموعة العطور'], ['details', 'Product details', 'تفاصيل العطر'], ['checkout', 'Checkout', 'إتمام الشراء']]),
  project('afaq', 'Afaq', 'Education', 'تعليم',
    'An online learning space for exploring a course, following a lesson and seeing how much of a learning path is complete.',
    'منصة تعلّم لاستكشاف الدورات ومتابعة الدروس ومعرفة ما أُنجز من المسار الدراسي.',
    [['courses', 'Course discovery', 'استكشاف الدورات'], ['lesson', 'Lesson viewer', 'عرض الدرس'], ['dashboard', 'Student dashboard', 'لوحة الطالب']]),
  project('circuit', 'Circuit', 'Automotive', 'سيارات',
    'A vehicle discovery site with a detailed specifications sheet and a side-by-side comparison for electric grand touring models.',
    'موقع لاستكشاف السيارات يقدّم مواصفات مفصّلة ومقارنة جنباً إلى جنب بين طرازات كهربائية مخصّصة للسفر.',
    [['discovery', 'Vehicle discovery', 'استكشاف السيارات'], ['specifications', 'Specifications', 'المواصفات'], ['comparison', 'Comparison', 'مقارنة السيارات']]),
  {
    slug: 'signal-lab', title: 'Signal Lab',
    description: 'Train a small classifier and watch it learn a decision boundary.',
    arabic: 'درّب مصنّفاً صغيراً وراقب كيف يتعلّم الحدّ الفاصل بين الفئات.',
    type: 'Interactive learning', typeAr: 'تعلّم تفاعلي',
    cover: '/images/visual-concepts/signal-lab/cover.webp', og: '/share/signal-lab.jpg', interactive: true,
  },
];
