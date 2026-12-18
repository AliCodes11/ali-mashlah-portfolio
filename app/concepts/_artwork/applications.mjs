import { app, site, panel, sub, stack, button, chip, tag, heading, eyebrow, cols, three, rows, details, field, filter, map, checklist, stats, table, graph, spark } from './common.mjs';

const medora = (nav, html) => app('medora',['Find a doctor','Appointments','Patient dashboard','Messages','Profile'],nav,html,'LH','Layla Hamdi');
const sifr = (nav, html) => app('sifr',['Documents','AI conversation','Analysis','Saved excerpts','Settings'],nav,html,'SM','Studio workspace');
const dinar = (nav, html) => app('dinar',['Overview','Transactions','Spending analytics','Budgets','Accounts'],nav,html,'RK','Rami Karam');
const madar = (nav, html) => app('madar',['Dispatch','Tracking','Routes','Drivers','Reports'],nav,html,'NC','Central dispatch');
const afaq = (nav, html) => app('afaq',['Explore courses','My classroom','Progress','Saved courses','Profile'],nav,html,'SA','Salma Abbas');
const active = label => chip(label);
const doctor = (initials, name, specialty, schedule) => panel(`<div class="doctor"><span class="avatar">${initials}</span><strong>${name}</strong><small class="quiet">${specialty}</small>${chip(schedule)}</div>`);
const visitDays = ['Mon 8','Tue 9','Wed 10','Thu 11','Fri 12','Sat 13','Sun 14'];
const chart = 'M0 125 C55 117 76 94 121 98 S176 121 229 94 S283 68 324 75 S382 109 432 62 S483 60 529 48 S594 35 640 25';
const airChart = 'M0 124 C60 99 84 120 123 99 S207 106 256 84 S334 88 384 62 S458 86 509 51 S583 61 640 25';

const appointments = [
  ['Primary care follow-up', 'Dr Rana Saleh · Family medicine', '11 Jun · 10:30'],
  ['Eye examination', 'Dr Amal Dawood · Ophthalmology', '19 Jun · 14:15'],
];
const transactions = [
  ['Cedar House Market','Groceries','Today, 9:41','−SAR 181.50'],
  ['Rihla Booking','Travel','Jun 11','−SAR 1,160.00'],
  ['Monthly payroll','Income','Jun 9','+SAR 12,800.00'],
  ['Lantern Studio','Shopping','Jun 7','−SAR 245.00'],
  ['Bait Coffee','Dining','Jun 6','−SAR 38.00'],
  ['City Transit','Transport','Jun 5','−SAR 52.00'],
];

const shipRows = [
  ['MD-84106','Riyadh','N. Al-Salem',active('On route'),'14:20'],
  ['MD-84105','Diriyah','K. Faisal',active('Delivered'),'13:45'],
  ['MD-84104','Riyadh','A. Sultan',active('At depot'),'15:10'],
  ['MD-84103','Al Malqa','T. Omar',active('On route'),'14:55'],
  ['MD-84102','Al Olaya','N. Al-Salem',active('Scheduled'),'16:30'],
];
const course = (title, section, length, color) => panel(`<div style="background:${color};height:82px;border-radius:6px;display:grid;place-items:center;color:#fff4fb;margin-bottom:12px;font-size:33px">✧</div><small class="quiet">${section}</small><h2>${title}</h2><small>${length}</small>`);
const progress = p => `<div class="progress"><i style="--w:${p}%"></i></div>`;
const fitness = (ey, title, description, body) => site('athletica',['Training','Exercise library','Progress'],'Training log',`<section class="fitness"><div class="stack">${heading(ey,title,description)}${filter('Session 04','Cycle 01','3 days / week')}</div><div class="phone-ui">${body}</div></section>`);
const barbell = `<svg viewBox="0 0 160 110"><path d="M25 54h110m-95-20v40m12-51v62m56-62v62m12-51v40" fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round"/><circle cx="80" cy="54" r="13" fill="none" stroke="currentColor" stroke-width="3"/></svg>`;
const aiSources = [
  ['Renewal period','Supplier Agreement · Page 3','§ 4.1'],
  ['Payment terms','Supplier Agreement · Page 5','§ 6.2'],
  ['Data retention','Implementation Appendix · Page 2','§ 2'],
];
const documents = '<h3>Supplier Agreement</h3><p><strong>4.1 · Term and renewal</strong><br>The initial term is 12 months from the effective date. Either party may terminate the renewal by giving 30 days’ written notice.</p><p><strong>6.2 · Payment</strong><br>Invoices are due within 45 days of receipt, unless otherwise stated in the applicable purchase order.</p>';

export const applications = {
  medora: {
    doctors: medora('Find a doctor', `${heading('Care directory','Find a specialist','Search our sample directory by specialty and appointment availability.') }${filter('All specialties','Family medicine','Dermatology','Cardiology','This week')}${three(doctor('RS','Dr Rana Saleh','Family medicine','Today · 10:30'),doctor('HK','Dr Hadi Khalil','Dermatology','Tomorrow · 09:00'),doctor('AD','Dr Amal Dawood','Ophthalmology','Friday · 14:15'))}${three(doctor('YN','Dr Yousef Nassar','Cardiology','Monday · 10:45'),doctor('NA','Dr Noor Azzam','Paediatrics','Wednesday · 11:30'),doctor('SZ','Dr Samer Zaid','Internal medicine','Wednesday · 15:00'))}`),
    booking: medora('Appointments', `${heading('New appointment','Choose a date and time.')}${cols(panel('<h2>June 2026</h2><div class="calendar">'+visitDays.map((value,i) => '<span class="'+(i===3?'on':'')+'">'+value+'</span>').join('')+'</div><div class="sep"></div><h2>Thursday, June 11</h2><div class="time-tiles">'+['09:45','10:30','11:15','13:30','14:15','16:00'].map((value,i) => i===1?chip(value):tag(value)).join('')+'</div>'),panel('<div class="flex"><span class="avatar">RS</span><div><h2>Dr Rana Saleh</h2><p class="quiet">Family medicine · In-person</p></div></div><div class="sep"></div>'+checklist([['Thursday, June 11 · 10:30','30 minutes'],['Medora Central Clinic','Second floor, Room 6'],['Visit type','Follow-up']])+sub('Please arrive 10 minutes before your appointment.')+'<br>'+button('Book appointment')))}`),
    dashboard: medora('Patient dashboard', `${heading('Patient portal','Good morning, Layla.')}${stats([['Upcoming visits','2','June 11 and 19'],['Care team','3','Specialists'],['Unread messages','1','From Medora Central']])}${cols(panel('<h2>Upcoming appointments</h2>'+rows(appointments)),panel('<h2>Recent activity</h2>'+rows([['Visit summary available','Primary care · May 28','View'],['Appointment confirmed','Eye examination · June 19','View']])))}${panel('<h2>Quick access</h2>'+filter('My appointments','Message care team','Patient details'))}`),
  },
  sifr: {
    upload: sifr('Documents', `${heading('Library','Documents') }<div class="drop"><span style="font-size:30px">⇧</span><strong>Drop documents here</strong><small class="quiet">PDF, DOCX and TXT · 50 MB per file</small>${button('Choose files')}</div>${panel('<h2>Recently added</h2>'+table(['File','Type','Added','Status'],[['Supplier Agreement','PDF · 12 pages','Today',active('Ready')],['Implementation Appendix','PDF · 6 pages','Today',active('Ready')],['Checklist v3','DOCX · 2 pages','Yesterday',active('Ready')]]))}`),
    conversation: sifr('AI conversation', `${heading('Supplier Agreement.pdf','Ask your document.') }<div class="conversation">${panel('<blockquote>When does the supplier agreement renew, and how much notice is required?</blockquote><h2>Sifr</h2>'+sub('The initial term is 12 months. The agreement renews unless either party gives written notice at least 30 days before the term ends.')+' <sup class="source">1</sup><div class="sep"></div>'+tag('1 · Supplier Agreement, page 3')+'<br><br>'+field('Ask a follow-up','What about payment terms?'))}<div class="document">${eyebrow('Cited passage · Page 3')}${documents}</div></div>`),
    analysis: sifr('Analysis', `${heading('Supplier Agreement.pdf','Contract brief','Structured findings with references to the original document.') }${three(panel('<small class="quiet">Initial term</small><br><b class="number">12 mo</b>'),panel('<small class="quiet">Notice period</small><br><b class="number">30 days</b>'),panel('<small class="quiet">Payment window</small><br><b class="number">45 days</b>'))}${cols(panel('<h2>Key findings</h2>'+rows(aiSources)),panel('<h2>Review notes</h2>'+sub('The notice period is stated in the renewal clause. Confirm how the effective date is recorded in the signed copy.')+filter('3 cited findings','2 source documents')))}`),
  },
  dinar: {
    overview: dinar('Overview', `${heading('Personal workspace','Your money at a glance.') }<div class="cols"><div class="balance"><small>Total balance</small><br><b class="number">SAR 28,460.50</b><div class="row"><small>Across 3 accounts</small><small>↗ 6.8% this month</small></div></div>${panel('<h2>June cash flow</h2>'+details([['Income','SAR 12,800'],['Expenses','SAR 5,362'],['Net','SAR 7,438']]))}</div>${cols(panel('<h2>Balance history</h2>'+spark(chart)),panel('<h2>Recent activity</h2>'+rows(transactions.slice(0,4).map(([name,group,date,value]) => [name,group+' · '+date,value]))))}`),
    transactions: dinar('Transactions', `${heading('Activity','Transactions','Review sample payments and transfers across your accounts.')}${filter('All transactions','June 2026','All accounts','All categories')}${panel(table(['Transaction','Category','Date','Amount'],transactions))}${panel('<div class="between"><strong>Net activity</strong><span>SAR 11,123.50</span></div>')}`),
    analytics: dinar('Spending analytics', `${heading('June 2026','Spending by category.') }${cols(panel('<h2>Total expenses</h2><div class="ring"><b>SAR 5,362</b></div>'+rows([['Housing','32%','SAR 1,716'],['Food and groceries','25%','SAR 1,340'],['Travel','20%','SAR 1,072'],['Other','23%','SAR 1,234']])),panel('<h2>Spending by week</h2>'+graph([48,67,61,83],['1–7 Jun','8–14 Jun','15–21 Jun','22–28 Jun'])+'<div class="sep"></div>'+sub('June spending is 8% below the previous month.')))}`),
  },
  athletica: {
    workouts: fitness('Training cycle','Stronger<br>each week.','A small programme built around three focused sessions and a single training log.', `<div class="stack"><small class="ey">Monday · Week 2</small><h2>Today's plan</h2><div class="workout-art">${barbell}</div>${panel('<strong>Lower body · Strength</strong>'+sub('42 min · 5 exercises'))}${rows([['Goblet squat','3 × 10','01'],['Romanian deadlift','3 × 8','02'],['Split squat','3 × 10','03']])}${button('Start workout')}</div>`),
    exercise: fitness('Exercise library','Lift with<br>control.','The workout view keeps set counts, rest windows and training cues close together.', `<div class="stack"><small class="ey">02 / 05 · Lower body</small><h2>Romanian deadlift</h2><div class="workout-art">${barbell}</div>${details([['Sets','3'],['Reps','8'],['Rest','90 sec']])}${panel('<strong>Training cue</strong>'+sub('Move through a comfortable range at a controlled pace.'))}${rows([['Set 1','8 reps','Complete'],['Set 2','8 reps','Up next'],['Set 3','8 reps','Queued']])}${button('Log set')}</div>`),
    progress: fitness('Training log','See your<br>progress.','Track completed work and keep an eye on how consistently you train.', `<div class="stack"><small class="ey">Last 6 weeks</small><h2>Training progress</h2>${panel('<strong>Volume per week</strong>'+spark(airChart,['W1','W2','W3','W4','W5','W6']))}${cols(panel('<b class="number">14</b><br><small>Sessions</small>'),panel('<b class="number">92%</b><br><small>Consistency</small>'))}${rows([['Lower body','+12% volume','↗'],['Upper body','+8% volume','↗'],['Mobility','4 sessions','✓']])}</div>`),
  },
  madar: {
    dispatch: madar('Dispatch', `${heading('Riyadh operations','Delivery dashboard') }${stats([['Active shipments','48','Across 9 routes'],['On time','96%','Today'],['Delivered','126','Since 08:00']])}${panel('<h2>Live shipments</h2>'+table(['Shipment','Destination','Driver','Status','ETA'],shipRows))}${panel('<h2>Next dispatch</h2>'+details([['Route','R-018 · Al Olaya'],['Driver','N. Al-Salem'],['Departure','15:00']]))}`),
    tracking: madar('Tracking', `${heading('Shipment tracking','MD-84106','Al Olaya depot → King Fahd district') }${cols(panel('<h2>Status timeline</h2>'+checklist([['Label created','Today · 09:05'],['Received at depot','Today · 09:48'],['Loaded on vehicle','Today · 11:15'],['On route','Today · 12:20'],['Delivery estimate','Today · 14:20']])) ,panel('<h2>Shipment details</h2>'+rows([['Status','Live carrier update',active('On route')],['Driver','Route R-018','N. Al-Salem'],['Vehicle','Electric van','VH-027'],['Packages','Standard','2'],['Delivery window','Local time','14:00–15:00']])))}`),
    route: madar('Routes', `${heading('Live route','R-018 · Central Riyadh') }<div class="route-layout">${map([['Depot',18,75],['1 Complete',38,53],['2 Current',68,31],['3 Next',78,25]],true)}${panel('<h2>Route stops</h2>'+checklist([['Al Olaya depot','Departed · 12:20'],['King Fahd Road','Delivered · 13:06'],['Central Riyadh','Arrival · 14:20'],['Al Malqa','Arrival · 15:00']])+sub('18.4 km remaining · 4 parcels'))}</div>`),
  },
  afaq: {
    courses: afaq('Explore courses', `<div class="course-banner"><div>${heading('Afaq · Learning paths','Learn by making.','Short courses, practical exercises and guided learning paths.')}</div><div class="course-graphic"></div></div>${filter('All subjects','Design','Development','Data','Business')}${three(course('Design systems in practice','Design','8 lessons · 3 hours','#765498'),course('Practical data analysis','Data','12 lessons · 4 hours','#795e9c'),course('Interfaces with React','Development','15 lessons · 6 hours','#494478'))}${panel('<h2>Continue learning</h2>'+rows([['Design systems in practice','Lesson 3 of 8','38%']]))}`),
    lesson: afaq('My classroom', `${heading('Design systems in practice','Tokens for colour.')}${cols('<div class="lesson-video"><div><svg viewBox="0 0 170 110"><rect x="11" y="12" width="70" height="70" rx="8" fill="#caa8e9"/><rect x="51" y="31" width="70" height="70" rx="8" fill="#8460aa"/><circle cx="115" cy="58" r="38" fill="#eeceee"/><path d="M104 44l22 14-22 14z" fill="#563872"/></svg><p>Tokens for colour</p><small>03 / 08 · 11 min</small></div></div>', panel('<h2>Course outline</h2>'+rows([['01 · Foundation','Lesson complete','✓'],['02 · Components','Lesson complete','✓'],['03 · Tokens for colour','Current lesson','▶'],['04 · Spacing','Coming up','11 min'],['05 · Accessibility','Coming up','14 min']])))}${panel('<h2>Lesson notes</h2>'+sub('Name tokens for the job they do. Group related decisions so a theme can change without rewriting every component.'))}`),
    dashboard: afaq('Progress', `${heading('Student dashboard','Welcome back, Salma.') }${stats([['Active courses','2','1 in progress this week'],['Completed lessons','11','Across all courses'],['Study time','4h 20m','This month']])}${panel('<h2>Your learning paths</h2><div class="row"><div><strong>Design systems in practice</strong><br><small>3 of 8 lessons complete</small></div><div style="width:28%">'+progress(38)+'</div></div><div class="row"><div><strong>Practical data analysis</strong><br><small>8 of 12 lessons complete</small></div><div style="width:28%">'+progress(67)+'</div></div>')}${panel('<h2>Study time</h2>'+graph([53,67,42,82,72,48,57]))}`),
  },
};
