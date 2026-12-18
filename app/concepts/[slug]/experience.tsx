'use client';

import { useState } from 'react';
import { Check, RotateCcw, Utensils } from 'lucide-react';
import { useLanguage } from '@/lib/language';

const homes = [
  { name: 'Courtyard House', ar: 'بيت الفناء', city: 'Dubai', cityAr: 'دبي', rooms: 4, area: 304, price: 5200000, color: 'sand' },
  { name: 'Harbour Apartment', ar: 'شقة المرفأ', city: 'Dubai', cityAr: 'دبي', rooms: 2, area: 132, price: 2840000, color: 'sea' },
  { name: 'The Olive Residence', ar: 'دار الزيتون', city: 'Abu Dhabi', cityAr: 'أبوظبي', rooms: 3, area: 218, price: 3900000, color: 'olive' },
  { name: 'Dune Studio', ar: 'استوديو الكثيب', city: 'Abu Dhabi', cityAr: 'أبوظبي', rooms: 1, area: 74, price: 1140000, color: 'clay' },
];

export function Bayt() {
  const { language, t } = useLanguage();
  const [city,setCity] = useState('all');
  const [sort,setSort] = useState('featured');
  const [chosen,setChosen] = useState<string[]>([]);
  const prices = new Intl.NumberFormat(language === 'ar' ? 'ar-AE' : 'en-AE',{ style:'currency',currency:'AED',maximumFractionDigits:0 });
  const visible = homes.filter(home => city === 'all' || home.city === city);
  if (sort === 'price') visible.sort((a,b) => a.price - b.price);
  return <>
    <div className="cp-filter">
      <label>{t('Location','الموقع')}<select value={city} onChange={event => setCity(event.target.value)}><option value="all">{t('All locations','كل المواقع')}</option><option value="Dubai">{t('Dubai','دبي')}</option><option value="Abu Dhabi">{t('Abu Dhabi','أبوظبي')}</option></select></label>
      <label>{t('Sort by','ترتيب حسب')}<select value={sort} onChange={event => setSort(event.target.value)}><option value="featured">{t('Featured','المختارة')}</option><option value="price">{t('Lowest price','السعر الأقل')}</option></select></label>
    </div>
    <div className="cp-homes">{visible.map(home => <article key={home.name}>
      <div className={`cp-house house-${home.color}`} aria-hidden="true"><div/><div/><div/></div>
      <div className="cp-home-body"><small>{t(home.city,home.cityAr)}</small><h2>{t(home.name,home.ar)}</h2><p>{home.rooms} {t('bedrooms','غرف نوم')} · {home.area} {t('m²','م²')}</p><strong><bdi>{prices.format(home.price)}</bdi></strong>
        <button type="button" aria-pressed={chosen.includes(home.name)} disabled={chosen.length === 2 && !chosen.includes(home.name)} onClick={() => setChosen(chosen.includes(home.name) ? chosen.filter(id => id !== home.name) : [...chosen,home.name])}>{chosen.includes(home.name) && <Check size={16}/>}{t('Compare','قارن')}</button>
      </div>
    </article>)}</div>
    <section className="cp-compare" aria-live="polite">
      <h2>{t('Compare homes','قارن بين العقارات')}</h2>
      {chosen.length < 2 && <p>{t('Select two homes to compare their size and price per square metre.','اختر عقارين لمقارنة المساحة والسعر لكل متر مربع.')}</p>}
      <div>{homes.filter(home => chosen.includes(home.name)).map(home => <article key={home.name}><strong>{t(home.name,home.ar)}</strong><p><bdi>{prices.format(home.price / home.area)}</bdi> / {t('m²','م²')}</p><p>{home.area} {t('m²','م²')}</p></article>)}</div>
      {chosen.length > 0 && <button type="button" onClick={() => setChosen([])}>{t('Clear comparison','امسح المقارنة')}</button>}
    </section>
  </>;
}

const seats = [2,3,4,5,6];
const times = ['17:30','18:15','19:00','19:45','20:30','21:15'];
const visits = [23,24,25,26].map(day => new Date(Date.UTC(2026, 3, day, 12)));

export function Tablely() {
  const { language, t } = useLanguage();
  const [day,setDay] = useState(0);
  const [party,setParty] = useState(2);
  const [time,setTime] = useState('');
  const [confirmed,setConfirmed] = useState(false);
  const format = new Intl.DateTimeFormat(language === 'ar' ? 'ar-u-ca-gregory' : 'en',{ weekday:'long', month:'short', day:'numeric' });
  return <div className="cp-tablely">
    <article className="cp-menu"><Utensils size={32}/><h2>{t('The Fig Table','مائدة التين')}</h2><p>{t('A sample Levantine dinner service.','تجربة حجز لمطعم يقدّم أطباقاً شامية.')}</p><ul><li>{t('Charred aubergine','باذنجان مشوي')}</li><li>{t('Pomegranate and freekeh','فريكة مع الرمان')}</li><li>{t('Cardamom milk pudding','مهلبية بالهيل')}</li></ul></article>
    <section className="cp-reservation"><h2>{t('Find a table','احجز طاولة')}</h2>
      {confirmed ? <div className="cp-confirmed" role="status"><Check size={30}/><h3>{t('Sample reservation confirmed','تم تأكيد الحجز التجريبي')}</h3><p>{format.format(visits[day])} · <bdi>{time}</bdi> · {party} {t('guests','ضيوف')}</p><button type="button" onClick={() => {setTime('');setConfirmed(false);}}>{t('Start again','ابدأ من جديد')}</button></div> :
        <form onSubmit={event => {event.preventDefault(); if(time) setConfirmed(true);}}>
          <label>{t('Date','التاريخ')}<select value={day} onChange={event => {setDay(Number(event.target.value));setTime('');}}>{visits.map((date,index) => <option value={index} key={index}>{format.format(date)}</option>)}</select></label>
          <label>{t('Guests','عدد الضيوف')}<select value={party} onChange={event => {setParty(Number(event.target.value));setTime('');}}>{seats.map(value => <option key={value}>{value}</option>)}</select></label>
          <fieldset><legend>{t('Available times','الأوقات المتاحة')}</legend><div>{times.filter((_,index) => (index + day) % 4 !== 1 && (party < 5 || index % 2 === 0)).map(value => <button type="button" key={value} aria-pressed={time === value} onClick={() => setTime(value)}><bdi>{value}</bdi></button>)}</div></fieldset>
          <button type="submit" disabled={!time}>{t('Confirm sample reservation','أكّد الحجز التجريبي')}</button>
        </form>}
    </section>
  </div>;
}

const points = [[-0.8,-0.6,0],[-0.65,0.2,0],[-0.24,-0.76,0],[-0.37,0.38,0],[0.12,-0.67,0],[0.25,0.34,1],[0.36,-0.22,1],[0.46,0.67,1],[0.71,0.22,1],[0.76,-0.56,1]];
const sigmoid = (x: number) => 1 / (1 + Math.exp(-x));
const initial = { x: .01, y: .25, b: 0, steps: 0 };
export function SignalLab() {
  const { t } = useLanguage();
  const [model,setModel] = useState(initial);
  const [rate,setRate] = useState(.45);
  const [probe,setProbe] = useState(0);
  const predict = (x: number,y: number) => sigmoid(model.x*x + model.y*y + model.b);
  const loss = -points.reduce((sum,[x,y,label]) => sum + Math.log(label ? predict(x,y) : 1 - predict(x,y)),0)/points.length;
  const accuracy = points.filter(([x,y,label]) => Number(predict(x,y) >= .5) === label).length;

  function train(steps: number) {
    setModel(previous => {
      const current = {...previous};
      for (let index = 0; index < steps; index++) {
        const gradient = points.reduce(([gx,gy,gb],[x,y,label]) => {
          const delta = sigmoid(current.x*x+current.y*y+current.b)-label;
          return [gx+delta*x,gy+delta*y,gb+delta];
        },[0,0,0]);
        current.x -= rate*gradient[0]/points.length;
        current.y -= rate*gradient[1]/points.length;
        current.b -= rate*gradient[2]/points.length;
      }
      current.steps += steps;
      return current;
    });
  }

  return <div className="cp-signal">
    <div className="cp-plot" role="img" aria-label={t('Classifier probability map with ten training points','خريطة احتمالات المصنّف وعشر نقاط تدريب')}>
      {Array.from({ length: 225 }, (_, index) => {
        const p = predict((index % 15 - 7) / 7, (7 - Math.floor(index / 15)) / 7);
        return <i key={index} style={{ backgroundColor: `oklch(${.23 + Math.abs(p-.5)*.4} .09 ${p < .5 ? 235 : 35})` }}/>;
      })}
      {points.map(([x,y,label],index) => <span className={label ? 'cp-orange' : 'cp-cyan'} key={index} style={{ left:`${(1+x)*50}%`,top:`${(1-y)*50}%` }}/>)}
      <span className="cp-probe" style={{left:`${(1+probe)*50}%`, top:'50%'}}/>
    </div>
    <section className="cp-model">
      <h2>{t('Binary classifier','مصنّف ثنائي')}</h2>
      <dl><div><dt>{t('Training steps','خطوات التدريب')}</dt><dd>{model.steps}</dd></div><div><dt>{t('Log loss','قيمة الخطأ')}</dt><dd>{loss.toFixed(3)}</dd></div><div><dt>{t('Correct predictions','التصنيفات الصحيحة')}</dt><dd>{accuracy}/{points.length}</dd></div></dl>
      <label>{t('Learning rate','معدل التعلّم')} <bdi>{rate}</bdi><input type="range" min=".05" max="1" step=".05" value={rate} onChange={event => setRate(Number(event.target.value))}/></label>
      <label>{t('Probe position','موقع نقطة الاختبار')}<input type="range" min="-1" max="1" step=".05" value={probe} onChange={event => setProbe(Number(event.target.value))}/></label>
      <p>{t('Orange class probability','احتمال الانتماء للفئة البرتقالية')} <bdi>{Math.round(predict(probe,0)*100)}%</bdi></p>
      <div className="cp-training"><button type="button" onClick={() => train(1)}>{t('Train one step','درّب خطوة واحدة')}</button><button type="button" onClick={() => train(20)}>{t('Train 20 steps','درّب ٢٠ خطوة')}</button><button type="button" aria-label={t('Reset training','أعد ضبط التدريب')} onClick={() => {setModel(initial);setRate(.45);setProbe(0);}}><RotateCcw size={19}/></button></div>
    </section>
  </div>;
}


