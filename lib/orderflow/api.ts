import { initialOrders, initialProducts } from './fixtures';
import { transitions, type ProductChanges, type Status, type Store } from './models';

const cookieName = 'orderflow_sandbox_v1';
const stockLimit = 99999;
const priceLimit = 10000000;

interface Session {
  statuses: Record<string, Status>;
  products: Record<string, ProductChanges>;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value && typeof value === 'object' && !Array.isArray(value));
}

function integerBetween(value: unknown, min: number, max: number): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= min && value <= max;
}

function name(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0 && value.length <= 48;
}

function changes(value: unknown): ProductChanges | undefined {
  if (!isRecord(value)) return;
  const { name: english, arabicName, price, stock } = value;
  if (name(english) && name(arabicName) && integerBetween(price, 1, priceLimit) && integerBetween(stock, 0, stockLimit)) {
    return { name: english.trim(), arabicName: arabicName.trim(), price, stock };
  }
}

function status(value: unknown): value is Status {
  return typeof value === 'string' && Object.hasOwn(transitions, value);
}

function freshSession(): Session {
  return { statuses: {}, products: {} };
}

function readSession(request: Request) {
  const session = freshSession();
  const cookie = (request.headers.get('cookie') || '').split(';')
    .map((part) => part.trim())
    .find((part) => part.startsWith(cookieName + '='))
    ?.slice(cookieName.length + 1);
  if (!cookie || cookie.length > 3600) return session;

  try {
    const bytes = Uint8Array.from(atob(cookie), (char) => char.charCodeAt(0));
    const data: unknown = JSON.parse(new TextDecoder().decode(bytes));
    if (!isRecord(data)) return session;
    for (const { id } of initialOrders) {
      const saved = isRecord(data.statuses) && data.statuses[id];
      if (status(saved)) session.statuses[id] = saved;
    }
    for (const { sku } of initialProducts) {
      const saved = isRecord(data.products) && changes(data.products[sku]);
      if (saved) session.products[sku] = saved;
    }
  } catch {
    return freshSession();
  }

  return session;
}

function store(session: Session): Store {
  return {
    orders: initialOrders.map((order) => ({ ...order, status: session.statuses[order.id] ?? order.status })),
    products: initialProducts.map((product) => ({ ...product, ...session.products[product.sku] })),
  };
}

function respond(data: unknown, statusCode = 200, cookie?: string) {
  const headers = new Headers({ 'Cache-Control': 'private, no-store', Vary: 'Cookie' });
  if (cookie) headers.set('Set-Cookie', cookie);
  return Response.json(data, { status: statusCode, headers });
}

function writeSession(request: Request, session: Session, clear = false) {
  const bytes = new TextEncoder().encode(JSON.stringify(session));
  const value = btoa(String.fromCharCode(...bytes));
  if (value.length > 3600) return respond({ error: 'storage' }, 422);

  const secure = new URL(request.url).protocol === 'https:' ? '; Secure' : '';
  const cookie = `${cookieName}=${clear ? '' : value}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${clear ? 0 : 1209600}${secure}`;
  return respond(store(session), 200, cookie);
}

export async function orderflowApi(request: Request): Promise<Response> {
  const session = readSession(request);
  if (request.method === 'GET') return respond(store(session));
  if (request.method !== 'POST') return respond({ error: 'invalid' }, 405);

  const origin = request.headers.get('origin');
  if (origin && origin !== new URL(request.url).origin) return respond({ error: 'invalid' }, 403);
  if (request.headers.get('content-type')?.split(';')[0] !== 'application/json') {
    return respond({ error: 'invalid' }, 415);
  }

  let command: unknown;
  try {
    const raw = await request.text();
    if (raw.length > 4096) return respond({ error: 'invalid' }, 413);
    command = JSON.parse(raw);
  } catch {
    return respond({ error: 'invalid' }, 400);
  }
  if (!isRecord(command)) return respond({ error: 'invalid' }, 400);
  if (command.action === 'reset') return writeSession(request, freshSession(), true);

  const current = store(session);
  if (command.action === 'editProduct') {
    const product = current.products.find(({ sku }) => sku === command.sku);
    const update = changes(command.changes);
    if (!product || !update) return respond({ error: 'invalid' }, 422);
    session.products[product.sku] = update;
    return writeSession(request, session);
  }

  if (command.action === 'setStatus') {
    const order = current.orders.find(({ id }) => id === command.id);
    if (!order || !status(command.status)) return respond({ error: 'invalid' }, 422);
    if (!transitions[order.status].includes(command.status)) return respond({ error: 'transition' }, 409);

    if (command.status === 'cancelled') {
      for (const line of order.lines) {
        const product = current.products.find(({ sku }) => sku === line.sku);
        if (!product) continue;
        const stock = product.stock + line.quantity;
        if (stock > stockLimit) return respond({ error: 'storage' }, 422);
        session.products[product.sku] = { ...changes(product)!, stock };
      }
    }

    session.statuses[order.id] = command.status;
    return writeSession(request, session);
  }

  return respond({ error: 'invalid' }, 400);
}
