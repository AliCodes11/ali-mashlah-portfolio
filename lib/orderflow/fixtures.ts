import type { Order, OrderLine, Product, Status } from './models';

export const initialProducts: Product[] = [
  { sku: 'ST-01', name: 'Canvas tote', arabicName: 'حقيبة قماشية', kind: 'bag', price: 8900, stock: 32 },
  { sku: 'ST-02', name: 'Studio mug', arabicName: 'كوب خزفي', kind: 'cup', price: 6400, stock: 5 },
  { sku: 'ST-03', name: 'Travel flask', arabicName: 'عبوة حرارية', kind: 'bottle', price: 11900, stock: 16 },
  { sku: 'ST-04', name: 'Pocket notebook', arabicName: 'دفتر جيب', kind: 'book', price: 4800, stock: 44 },
  { sku: 'ST-05', name: 'Arc table lamp', arabicName: 'مصباح آرك', kind: 'lamp', price: 28900, stock: 4 },
  { sku: 'ST-06', name: 'Tempo clock', arabicName: 'ساعة تيمبو', kind: 'clock', price: 16900, stock: 9 },
];

const cities = {
  riyadh: ['Riyadh', 'الرياض'],
  jeddah: ['Jeddah', 'جدّة'],
  dammam: ['Dammam', 'الدمّام'],
  khobar: ['Al Khobar', 'الخبر'],
  medina: ['Medina', 'المدينة المنوّرة'],
} as const;

function order(
  number: number,
  name: string,
  arabicName: string,
  cityKey: keyof typeof cities,
  day: number,
  status: Status,
  ...products: [productIndex: number, quantity: number][]
): Order {
  const [city, arabicCity] = cities[cityKey];
  const lines: OrderLine[] = products.map(([index, quantity]) => {
    const { sku, price } = initialProducts[index];
    return { sku, price, quantity };
  });

  return {
    id: 'OF-' + number,
    name,
    arabicName,
    city,
    arabicCity,
    date: `2026-04-${day}`,
    status,
    lines,
  };
}

export const initialOrders = [
  order(1054, 'Noura Haddad', 'نورة حدّاد', 'riyadh', 18, 'new', [4, 2], [1, 1]),
  order(1053, 'Yousef Khalil', 'يوسف خليل', 'jeddah', 18, 'processing', [2, 1], [3, 2]),
  order(1052, 'Huda Saad', 'هدى سعد', 'dammam', 18, 'shipped', [0, 2], [1, 1]),
  order(1051, 'Rami Nasser', 'رامي ناصر', 'medina', 17, 'delivered', [5, 1], [4, 1]),
  order(1050, 'Dana Karim', 'دانا كريم', 'riyadh', 17, 'cancelled', [4, 1]),
  order(1049, 'Lina Abbas', 'لينا عباس', 'khobar', 16, 'processing', [4, 2], [5, 1]),
  order(1048, 'Malik Samir', 'مالك سمير', 'jeddah', 16, 'shipped', [2, 2], [0, 1]),
  order(1047, 'Rana Amin', 'رنا أمين', 'dammam', 15, 'delivered', [5, 1], [2, 1]),
  order(1046, 'Adel Issa', 'عادل عيسى', 'riyadh', 15, 'delivered', [3, 3], [0, 1]),
  order(1045, 'Sarah Saleh', 'سارة صالح', 'medina', 14, 'delivered', [4, 2], [5, 2]),
  order(1044, 'Samer Taha', 'سامر طه', 'khobar', 13, 'delivered', [4, 1], [1, 2]),
  order(1043, 'Hana Younes', 'هناء يونس', 'riyadh', 12, 'delivered', [1, 3], [3, 2]),
];
