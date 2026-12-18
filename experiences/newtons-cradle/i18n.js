const ar = {
  'Newton’s Cradle': 'مهد نيوتن',
  "Newton's cradle experiment scene": 'مشهد تجربة مهد نيوتن',
  'Set up the experiment': 'إعداد التجربة',
  'Number of balls': 'عدد الكرات',
  'Thread (m)': 'طول الخيط (م)',
  'Radius (m)': 'نصف القطر (م)',
  'Mass (kg)': 'الكتلة (كغ)',
  'Gravity (m/s²)': 'الجاذبية (م/ث²)',
  'Material': 'المادة',
  'Wood': 'خشب',
  'Plastic': 'بلاستيك',
  'Metal': 'معدن',
  'Start experiment': 'ابدأ التجربة',
  'Parameters': 'الإعدادات',
  'Release left': 'حرّر الكرة اليسرى',
  'Release right': 'حرّر الكرة اليمنى',
  'Pause': 'إيقاف مؤقت',
  'Resume': 'استئناف',
  'Show parameters': 'أظهر الإعدادات',
  'Hide parameters': 'أخفِ الإعدادات',
  'Individual settings': 'إعدادات كل كرة',
  'All balls': 'كل الكرات',
  'Target': 'التعديل على',
  'Ball': 'الكرة',
  'Reset': 'إعادة الضبط',
  'Balls': 'الكرات',
  'Thread': 'الخيط',
  'Radius': 'نصف القطر',
  'Mass': 'الكتلة',
  'Weight': 'الكتلة',
  'Gravity': 'الجاذبية',
  'Status': 'الحالة',
  'Ready': 'جاهز',
  'Dragging': 'قيد السحب',
  'Released': 'تم التحرير',
  'm':'م',
  'kg':'كغ',
  'm/s²':'م/ث²',
  '3D is unavailable on this device. The preview shows the simulation at rest.': 'العرض ثلاثي الأبعاد غير متاح على هذا الجهاز. تظهر المعاينة المحاكاة في وضع السكون.',
};

export let language = 'en';
export const text = label => language === 'ar' ? ar[label] ?? label : label;
export const ballLabel = index => `${text('Ball')} ${new Intl.NumberFormat(language).format(index + 1)}`;

export function applyLanguage(next) {
  language = next === 'ar' ? 'ar' : 'en';
  document.documentElement.lang = language;
  document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
  document.title = text('Newton’s Cradle');
  for (const element of document.querySelectorAll('[data-i18n]')) {
    if (!element.dataset.i18n) element.dataset.i18n = element.textContent.trim();
    element.textContent = text(element.dataset.i18n);
  }
  for (const element of document.querySelectorAll('[data-i18n-aria]')) {
    if (!element.dataset.i18nAria) element.dataset.i18nAria = element.getAttribute('aria-label');
    element.setAttribute('aria-label', text(element.dataset.i18nAria));
  }
}
