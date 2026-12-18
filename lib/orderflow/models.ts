export type Locale = 'en' | 'ar';
export type Status = 'new' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
export type ProductKind = 'bag' | 'cup' | 'bottle' | 'book' | 'lamp' | 'clock';

export interface Product {
  sku: string;
  name: string;
  arabicName: string;
  kind: ProductKind;
  price: number;
  stock: number;
}

export interface OrderLine {
  sku: string;
  quantity: number;
  price: number;
}

export interface Order {
  id: string;
  name: string;
  arabicName: string;
  city: string;
  arabicCity: string;
  date: string;
  status: Status;
  lines: OrderLine[];
}

export interface Store {
  orders: Order[];
  products: Product[];
}

export const statusList: Status[] = ['new', 'processing', 'shipped', 'delivered', 'cancelled'];

export const transitions: Record<Status, Status[]> = {
  new: ['processing', 'cancelled'],
  processing: ['shipped', 'cancelled'],
  shipped: ['delivered'],
  delivered: [],
  cancelled: [],
};

export function orderTotal(order: Order) {
  return order.lines.reduce((sum, { quantity, price }) => sum + quantity * price, 0);
}

export const lowStock = 6;

export type ProductChanges = Pick<Product, 'name' | 'arabicName' | 'price' | 'stock'>;
export type Command =
  | { action: 'setStatus'; id: string; status: Status }
  | { action: 'editProduct'; sku: string; changes: ProductChanges }
  | { action: 'reset' };

export type ErrorCode = 'network' | 'invalid' | 'transition' | 'storage';
