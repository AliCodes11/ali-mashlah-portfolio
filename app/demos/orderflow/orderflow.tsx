'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, Box, CalendarDays, CircleDollarSign, Package, RotateCcw, Search, ShoppingBag, X } from 'lucide-react';
import { LanguageSwitch, useLanguage } from '@/lib/language';
import { lowStock, orderTotal, statusList, transitions, type Command, type Product, type Status, type Store } from '@/lib/orderflow/models';

const statuses: Record<Status, [string, string]> = {
  new: ['New','جديد'], processing: ['Processing','قيد التجهيز'],
  shipped: ['Shipped','تم الشحن'], delivered: ['Delivered','تم التسليم'], cancelled: ['Cancelled','ملغى'],
};

type View = 'orders' | 'inventory';
type Popup = { kind: 'order' | 'product'; id: string } | { kind: 'reset' };

export function OrderFlow() {
  const { language, t } = useLanguage();
  const [store, setStore] = useState<Store | null>(null);
  const [view, setView] = useState<View>('orders');
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const [dayFilter, setDayFilter] = useState<string | null>(null);
  const [popup, setPopup] = useState<Popup | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const busy = useRef(false);
  const dialog = useRef<HTMLDialogElement>(null);

  async function request(command?: Command) {
    if (busy.current) return false;
    busy.current = true;
    setError('');
    setLoading(true);
    try {
      const response = await fetch('/api/orderflow', command && {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(command),
      });
      if (!response.ok) {
        const body = await response.json() as { error?: string };
        throw new Error(body.error || 'network');
      }
      setStore(await response.json() as Store);
      if (command) setNotice(command.action === 'reset' ? 'reset' : 'saved');
      return true;
    } catch (reason) {
      setError(reason instanceof Error && ['transition','invalid','storage'].includes(reason.message) ? reason.message : 'network');
      return false;
    } finally {
      busy.current = false;
      setLoading(false);
    }
  }

  useEffect(() => { void Promise.resolve().then(() => request()); }, []);

  function open(next: Popup) {
    setError('');
    setNotice('');
    setPopup(next);
    dialog.current?.showModal();
  }

  function close() {
    dialog.current?.close();
    setPopup(null);
    setError('');
  }

  const ar = language === 'ar';
  const money = new Intl.NumberFormat(ar ? 'ar-SA' : 'en-SA', { style: 'currency', currency: 'SAR', maximumFractionDigits: 2 });
  const calendar = new Intl.DateTimeFormat(ar ? 'ar-SA-u-ca-gregory' : 'en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });
  const formatMoney = (cents: number) => money.format(cents / 100);
  const number = new Intl.NumberFormat(ar ? 'ar-SA' : 'en');
  const errorLabel = error === 'transition' ? t('This order has already changed. Refresh and retry.','تغيّرت حالة الطلب. حدّث الصفحة وحاول مجدداً.') :
    error === 'storage' ? t('This sandbox cannot save the change. Try updating a smaller value.','تعذّر حفظ التعديل. جرّب إدخال قيمة أصغر.') :
    error === 'invalid' ? t('Check the values and try again.','راجع القيم وحاول مجدداً.') :
    t('The sandbox is temporarily unavailable. Try again.','البيئة التجريبية غير متاحة مؤقتاً. حاول مجدداً.');
  const orders = store?.orders ?? [];
  const products = store?.products ?? [];
  const active = orders.filter(item => item.status !== 'cancelled');
  const totals = [
    { icon: CircleDollarSign, title: t('Order value','قيمة الطلبات'), value: formatMoney(active.reduce((sum,item) => sum + orderTotal(item), 0)) },
    { icon: ShoppingBag, title: t('Active orders','الطلبات النشطة'), value: number.format(active.filter(item => item.status !== 'delivered').length) },
    { icon: Box, title: t('Low stock','مخزون منخفض'), value: number.format(products.filter(item => item.stock < lowStock).length) },
  ];
  const days = [...new Set(orders.map(item => item.date))].sort().map(date => ({
    date, total: active.filter(item => item.date === date).reduce((sum,item) => sum + orderTotal(item), 0),
  }));
  const peak = Math.max(10000, ...days.map(day => day.total));
  const tick = Math.ceil(peak / 40000) * 10000;
  const max = tick * 4;
  const ticks = [max, tick * 3, tick * 2, tick, 0];
  const statusCounts = statusList.map(status => ({
    status, count: orders.filter(item => item.status === status).length,
  }));

  const matches = (values: string[]) => values.join(' ').toLowerCase().includes(query.trim().toLowerCase());
  const shownOrders = orders.filter(item => (filter === 'all' || item.status === filter) && (!dayFilter || item.date === dayFilter) && matches([item.id,item.name,item.arabicName,item.city,item.arabicCity]));
  const shownProducts = products.filter(item => (filter !== 'low' || item.stock < lowStock) && matches([item.sku,item.name,item.arabicName]));
  const order = popup?.kind === 'order' ? orders.find(item => item.id === popup.id) : undefined;
  const product = popup?.kind === 'product' ? products.find(item => item.sku === popup.id) : undefined;

  function switchView(next: View) {
    setView(next);
    setQuery('');
    setFilter('all');
    setDayFilter(null);
  }

  async function edit(event: FormEvent<HTMLFormElement>, item: Product) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const command: Command = { action: 'editProduct', sku: item.sku, changes: {
      name: String(data.get('name')), arabicName: String(data.get('arabicName')),
      price: Math.round(Number(data.get('price')) * 100), stock: Number(data.get('stock')),
    } };
    if (await request(command)) close();
  }

  return <main className="of">
    <aside className="of-sidebar">
      <a className="of-back" href="/#collection">{ar ? <ArrowRight size={16}/> : <ArrowLeft size={16}/>} {t('Portfolio','معرض الأعمال')}</a>
      <span className="of-brand"><i><Box size={21}/></i><bdi>OrderFlow</bdi></span>
      <nav aria-label={t('Workspace','مساحة العمل')}>
        <button type="button" aria-pressed={view === 'orders'} onClick={() => switchView('orders')}><ShoppingBag size={18}/>{t('Orders','الطلبات')}</button>
        <button type="button" aria-pressed={view === 'inventory'} onClick={() => switchView('inventory')}><Package size={18}/>{t('Inventory','المخزون')}</button>
      </nav>
      <div className="of-side-note"><button type="button" onClick={() => open({kind:'reset'})} disabled={loading || !store}><RotateCcw size={15}/>{t('Reset data','إعادة ضبط البيانات')}</button></div>
    </aside>
    <div className="of-content">
      <header className="of-header">
        <div><p>{t('Studio Supply Co.','استوديو سبلاي')}</p><h1>{t('Store operations','إدارة المتجر')}</h1></div>
        <div className="of-header-tools"><span className="of-sample">{t('Sample data','بيانات تجريبية')}</span><LanguageSwitch className="of-language"/></div>
      </header>
      {!store && <section className="of-empty" aria-live="polite">
        {loading ? t('Loading demo workspace…','جارٍ تحميل مساحة العمل…') : <><p role="alert">{errorLabel}</p><button className="of-solid" type="button" onClick={() => request()}>{t('Try again','حاول مجدداً')}</button></>}
      </section>}
      {store && <>
        <div className="of-metrics">{totals.map(metric => <article key={metric.title}>
          <div className="of-metric-label"><p>{metric.title}</p><i><metric.icon size={17}/></i></div>
          <strong><bdi>{metric.value}</bdi></strong>
        </article>)}</div>
        <div className="of-insights">
          <section className="of-sales" aria-labelledby="of-sales-title">
            <div className="of-panel-head">
              <div><h2 id="of-sales-title">{t('Order value by day','قيمة الطلبات حسب اليوم')}</h2><p>{t('Excludes cancelled orders','باستثناء الطلبات الملغاة')}</p></div>
              <span className="of-chart-range" dir="ltr"><CalendarDays size={14}/>{calendar.format(new Date(days[0].date))} – {calendar.format(new Date(days[days.length - 1].date))}</span>
            </div>
            <div className="of-chart">
              <div className="of-chart-axis" aria-hidden="true">{ticks.map(value => <span key={value}>{number.format(value / 100)}</span>)}</div>
              <div className="of-chart-columns">{days.map(day => {
                const label = calendar.format(new Date(day.date));
                return <button type="button" className="of-chart-day" key={day.date} aria-label={`${label}: ${formatMoney(day.total)}`} aria-pressed={view === 'orders' && dayFilter === day.date} onClick={() => {
                  if (view === 'inventory') switchView('orders');
                  setDayFilter(dayFilter === day.date ? null : day.date);
                }}>
                  <span className="of-bar"><i style={{ height: `${day.total / max * 100}%` }}/><span aria-hidden="true" className="of-bar-value"><bdi>{formatMoney(day.total)}</bdi></span></span>
                  <small>{label}</small>
                </button>;
              })}</div>
            </div>
          </section>
          <section className="of-breakdown" aria-labelledby="of-breakdown-title">
            <div className="of-panel-head"><div><h2 id="of-breakdown-title">{t('Order status','حالة الطلبات')}</h2><p>{t('All orders','جميع الطلبات')}</p></div><bdi>{number.format(orders.length)}</bdi></div>
            <ul>{statusCounts.map(({status,count}) => <li key={status}>
              <button type="button" className={`of-status-filter is-${status}`} aria-pressed={view === 'orders' && filter === status} onClick={() => {
                setView('orders');
                setFilter(view === 'orders' && filter === status ? 'all' : status);
                setQuery('');
                setDayFilter(null);
              }}><span><i/>{t(...statuses[status])}</span><bdi>{number.format(count)}</bdi><span className="of-status-track"><i style={{width: `${(count / Math.max(1, orders.length)) * 100}%`}}/></span></button>
            </li>)}</ul>
          </section>
        </div>
        <section className="of-table-card" aria-labelledby="of-records">
          <div className="of-table-head"><div><h2 id="of-records">{view === 'orders' ? t('Orders','الطلبات') : t('Inventory','المخزون')}</h2><p>{number.format(view === 'orders' ? shownOrders.length : shownProducts.length)} {t('records','من السجلات')}{dayFilter && <button className="of-clear-day" type="button" onClick={() => setDayFilter(null)}><X size={13}/>{calendar.format(new Date(dayFilter))}</button>}</p></div>
            <div className="of-filters">
              <label><Search size={16}/><input aria-label={t('Search records','بحث في السجلات')} placeholder={t('Search','بحث')} value={query} onChange={event => setQuery(event.target.value)}/></label>
              <select aria-label={t('Filter records','تصفية السجلات')} value={filter} onChange={event => setFilter(event.target.value)}>
                <option value="all">{t('All records','جميع السجلات')}</option>
                {view === 'orders' ? statusList.map(status => <option value={status} key={status}>{t(...statuses[status])}</option>) : <option value="low">{t('Low stock','مخزون منخفض')}</option>}
              </select>
            </div>
          </div>
          <div className="of-table-scroll" tabIndex={0} role="region" aria-label={t('Records','السجلات')}>
            <table className={`of-record-table is-${view}`}><thead>{view === 'orders' ? <tr><th>{t('Order','الطلب')}</th><th>{t('Customer','العميل')}</th><th>{t('Status','الحالة')}</th><th>{t('Total','الإجمالي')}</th><th><span className="sr-only">{t('Details','التفاصيل')}</span></th></tr> : <tr><th>{t('Product','المنتج')}</th><th>{t('SKU','الرمز')}</th><th>{t('In stock','المخزون')}</th><th>{t('Price','السعر')}</th><th><span className="sr-only">{t('Edit','تعديل')}</span></th></tr>}</thead>
            <tbody>{view === 'orders' ? shownOrders.map(item => <tr key={item.id}>
              <th scope="row"><bdi>{item.id}</bdi><small>{calendar.format(new Date(item.date))}</small></th><td>{ar ? item.arabicName : item.name}<small>{ar ? item.arabicCity : item.city}</small></td>
              <td><span className={`of-status is-${item.status}`}>{t(...statuses[item.status])}</span></td><td><bdi>{formatMoney(orderTotal(item))}</bdi></td>
              <td><button type="button" className="of-row-action" aria-label={`${t('View order','عرض الطلب')} ${item.id}`} onClick={() => open({kind:'order',id:item.id})}><ArrowUpRight size={18}/></button></td>
            </tr>) : shownProducts.map(item => <tr key={item.sku}>
              <th scope="row">{ar ? item.arabicName : item.name}</th><td><bdi>{item.sku}</bdi></td><td><span className={`of-status ${item.stock < lowStock ? 'is-processing' : 'is-delivered'}`}>{item.stock}</span></td><td><bdi>{formatMoney(item.price)}</bdi></td>
              <td><button type="button" className="of-row-action" aria-label={`${t('Edit','تعديل')} ${ar ? item.arabicName : item.name}`} onClick={() => open({kind:'product',id:item.sku})}><ArrowUpRight size={18}/></button></td>
            </tr>)}</tbody></table>
            {(view === 'orders' ? shownOrders : shownProducts).length === 0 && <p className="of-empty">{t('No matching records. Try another search or filter.','لا توجد نتائج مطابقة. جرّب بحثاً أو تصفية مختلفة.')}</p>}
          </div>
        </section>
        <p className="of-notice" aria-live="polite">{notice === 'saved' ? t('Changes saved.','تم حفظ التعديلات.') : notice === 'reset' ? t('Demo data restored.','أُعيدت البيانات التجريبية.') : ''}</p>
      </>}
      <dialog className="of-dialog" ref={dialog} onClose={() => setPopup(null)} onCancel={event => { if (loading) event.preventDefault(); }} aria-labelledby="of-dialog-title">
        <header><h2 id="of-dialog-title">{order?.id ?? (product ? t('Edit product','تعديل المنتج') : t('Reset demo data','إعادة ضبط البيانات'))}</h2><button className="of-row-action" type="button" aria-label={t('Close','إغلاق')} disabled={loading} onClick={close}><X size={21}/></button></header>
        {order && <>
          <p>{ar ? order.arabicName : order.name} · {ar ? order.arabicCity : order.city}</p>
          <span className={`of-status is-${order.status}`}>{t(...statuses[order.status])}</span>
          <ul>{order.lines.map(line => {
            const item = products.find(candidate => candidate.sku === line.sku);
            return <li key={line.sku}><span>{ar ? item?.arabicName : item?.name} × {line.quantity}</span><bdi>{formatMoney(line.price * line.quantity)}</bdi></li>;
          })}</ul>
          <p className="of-dialog-total"><strong>{t('Order total','إجمالي الطلب')}</strong><bdi>{formatMoney(orderTotal(order))}</bdi></p>
          <div className="of-dialog-actions">{transitions[order.status].map(status => <button key={status} type="button" className={status === 'cancelled' ? 'of-outline' : 'of-solid'} disabled={loading} onClick={async () => {
            if (await request({action:'setStatus',id:order.id,status})) close();
          }}>{status === 'cancelled' ? t('Cancel & restock','ألغِ الطلب وأعد المخزون') : `${t('Mark as','تغيير الحالة:')} ${t(...statuses[status])}`}</button>)}</div>
        </>}
        {product && <form key={product.sku} onSubmit={event => edit(event, product)}>
          <label>{t('English name','الاسم بالإنجليزية')}<input name="name" dir="ltr" defaultValue={product.name} required maxLength={48}/></label>
          <label>{t('Arabic name','الاسم بالعربية')}<input name="arabicName" dir="rtl" defaultValue={product.arabicName} required maxLength={48}/></label>
          <div><label>{t('Price (SAR)','السعر بالريال السعودي')}<input name="price" type="number" defaultValue={product.price / 100} min=".01" max="100000" step=".01" required/></label><label>{t('Stock','المخزون')}<input name="stock" type="number" defaultValue={product.stock} min="0" max="99999" required/></label></div>
          <button type="submit" className="of-solid" disabled={loading}>{t('Save product','حفظ المنتج')}</button>
        </form>}
        {popup?.kind === 'reset' && <><p>{t('Restore the original orders, product names, prices, and stock levels.','استعد الطلبات وأسماء المنتجات والأسعار ومستويات المخزون الأصلية.')}</p><div className="of-dialog-actions"><button type="button" className="of-solid" disabled={loading} onClick={async () => { if (await request({action:'reset'})) { switchView('orders'); close(); } }}>{t('Reset data','إعادة ضبط البيانات')}</button></div></>}
        {loading && popup && <p role="status">{t('Saving…','جارٍ الحفظ…')}</p>}{error && popup && <p role="alert" className="of-error">{errorLabel}</p>}
      </dialog>
    </div>
  </main>;
}
