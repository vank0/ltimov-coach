import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { loginEmail, couponCheck, discountOf, saleUsage, saleState, pickSale, debtOf, toCSV, move, exFilter, flat, link, unlink, ssTags, restDue, finishBl, ivPlan, ivAt, fitSets } from './logic.js';
import { FX } from './exercises.js';

const SB_URL='https://hkdyuzxdugxogntnnkik.supabase.co',SB_KEY='sb_publishable_Ig1zFuThi9Kv18Tm6vwaew_sWRzh0uS';
const sb = createClient(SB_URL, SB_KEY);

/* ---------- helpers ---------- */
const $=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad=n=>String(n).padStart(2,'0');
const iso=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const pd=s=>{const[y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
const addD=(s,n)=>{const d=pd(s);d.setDate(d.getDate()+n);return iso(d)};
const addM=(s,n)=>{const d=pd(s);d.setMonth(d.getMonth()+n);return iso(d)};
const diffD=(a,b)=>Math.round((pd(b)-pd(a))/864e5);
let TODAY=iso(new Date());
const uid=()=>crypto.randomUUID();
const clone=o=>JSON.parse(JSON.stringify(o));
const MS=['яну','фев','мар','апр','май','юни','юли','авг','сеп','окт','ное','дек'];
const MF=['януари','февруари','март','април','май','юни','юли','август','септември','октомври','ноември','декември'];
const WD=['нд','пн','вт','ср','чт','пт','сб'];
const WDF=['неделя','понеделник','вторник','сряда','четвъртък','петък','събота'];
const fD=s=>{if(!s)return '—';const d=pd(s);return `${d.getDate()} ${MS[d.getMonth()]}`+(d.getFullYear()!==new Date().getFullYear()?` ${d.getFullYear()}`:'')};
const fDL=s=>{const d=pd(s);return `${WDF[d.getDay()]}, ${d.getDate()} ${MF[d.getMonth()]}`};
const num=(n,d=1)=>Number(n).toLocaleString('bg-BG',{maximumFractionDigits:d});
const sign=(n,d=1)=>(n>0?'+':n<0?'−':'')+num(Math.abs(n),d);
const money=n=>new Intl.NumberFormat('bg-BG',{style:'currency',currency:'EUR',minimumFractionDigits:n%1?2:0,maximumFractionDigits:2}).format(n);
const pl=(n,a,b)=>`${n}\u00a0${Math.abs(n)===1?a:b}`; // number and unit never split across lines
const toMin=t=>{const[h,m]=t.split(':').map(Number);return h*60+m};
const fromMin=m=>`${pad(Math.floor(m/60))}:${pad(m%60)}`;
const r25=x=>Math.round(x/2.5)*2.5;
const pnum=v=>{const n=parseFloat(String(v).replace(',','.'));return isFinite(n)?n:0};
const sum=(a,f)=>a.reduce((t,x)=>t+Number(f(x)||0),0);

const P={
home:'<path d="M3.5 11 12 4l8.5 7"/><path d="M6 9.5V20h12V9.5"/>',
users:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.6 3.4-5.5 6.5-5.5s5.7 1.9 6.5 5.5"/><path d="M15.5 4.7a3.5 3.5 0 0 1 0 6.6M18 14.8c1.8.7 3 2.4 3.5 5.2"/>',
cal:'<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
wallet:'<rect x="3" y="6" width="18" height="13" rx="2.5"/><path d="M3 10h18M15.5 14.5h2.5"/>',
gear:'<circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/>',
plus:'<path d="M12 5v14M5 12h14"/>',
dumb:'<path d="M6.5 7v10M17.5 7v10M3.5 9.5v5M20.5 9.5v5M6.5 12h11"/>',
phone:'<path d="M6.6 3.5h2.6l1.4 4.2-2 1.3a12 12 0 0 0 6.4 6.4l1.3-2 4.2 1.4v2.6a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 4.6 5.7a2 2 0 0 1 2-2.2z"/>',
search:'<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.3-4.3"/>',filter:'<path d="M4 6h16M7 12h10M10 18h4"/>',
x:'<path d="M6 6l12 12M18 6 6 18"/>',
check:'<path d="m5 12.5 4.5 4.5L19 7"/>',
left:'<path d="m15 5-7 7 7 7"/>',
right:'<path d="m9 5 7 7-7 7"/>',
edit:'<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',
trash:'<path d="M4 7h16M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13"/>',
camera:'<path d="M4 8h3.5L9 5.5h6L16.5 8H20v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
alert:'<path d="M12 4 21 20H3z"/><path d="M12 10v4.5M12 17.5v.01"/>',
pause:'<path d="M9 5v14M15 5v14"/>',play:'<path d="M7.5 5.5 18.5 12l-11 6.5z"/>',
spark:'<path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/>',
repeat:'<path d="M4 11V9a3 3 0 0 1 3-3h12l-3-3M20 13v2a3 3 0 0 1-3 3H5l3 3"/>',
tag:'<path d="M3.5 12.5V4h8.5l8.5 8.5-8.5 8.5z"/><circle cx="8" cy="8.5" r="1.3"/>',
copy:'<rect x="8.5" y="8.5" width="11" height="11" rx="2"/><path d="M15.5 8.5V6a1.5 1.5 0 0 0-1.5-1.5H6A1.5 1.5 0 0 0 4.5 6v8A1.5 1.5 0 0 0 6 15.5h2.5"/>',
down:'<path d="M12 4v11M7 10.5l5 5 5-5M5 20h14"/>',chev:'<path d="M6 9l6 6 6-6"/>',grip:'<path d="M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01" stroke-width="3.2"/>',link:'<path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1"/>',unlink:'<path d="M15.5 12.5l2-2a4 4 0 0 0-5.7-5.7l-2 2M8.5 11.5l-2 2a4 4 0 0 0 5.7 5.7l2-2M4 4l16 16"/>',timer:'<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M10 2h4"/>',
out:'<path d="M14 4h5v16h-5M10 8l-4 4 4 4M6 12h10"/>',
list:'<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>'
};
const I=(n,s=20)=>`<svg class="i" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n]}</svg>`;

/* ---------- domain ---------- */
const GROUPS=['Гърди','Гръб','Рамо','Бицепс','Трицепс','Крака','Седалище','Корем','Кардио','Мобилност','Друго'];
// name, group, base kg (0 = собствено тегло), risk: k коляно, b кръст, s рамо, e лакът, safer alternative
const BUILTIN=[
['Лежанка с щанга','Гърди',60,'',''],['Лежанка с дъмбели','Гърди',22,'',''],['Лежанка на наклон с дъмбели','Гърди',20,'',''],['Флайс с дъмбели','Гърди',12,'',''],['Кросоувър','Гърди',15,'',''],['Кофички','Гърди',0,'s','Лицеви опори'],['Лицеви опори','Гърди',0,'',''],
['Набирания','Гръб',0,'','Скрипец към гърди'],['Скрипец към гърди','Гръб',50,'',''],['Гребане с щанга','Гръб',50,'b','Гребане с дъмбел с опора'],['Гребане с дъмбел с опора','Гръб',24,'',''],['Долен скрипец','Гръб',45,'',''],['Мъртва тяга','Гръб',90,'b','Хиперекстензии'],['Хиперекстензии','Гръб',0,'',''],
['Военна преса','Рамо',40,'bs','Лендмайн преса'],['Раменна преса с дъмбели','Рамо',16,'s','Лендмайн преса'],['Лендмайн преса','Рамо',30,'',''],['Странично разтваряне','Рамо',8,'',''],['Предно повдигане','Рамо',8,'',''],['Лицеви дърпания','Рамо',20,'',''],
['Сгъване с щанга','Бицепс',30,'e','Чук'],['Сгъване с дъмбели','Бицепс',12,'',''],['Чук','Бицепс',12,'',''],['Концентрирано сгъване','Бицепс',10,'',''],
['Френско разгъване','Трицепс',25,'e','Разгъване на скрипец'],['Разгъване на скрипец','Трицепс',25,'',''],['Лежанка с тесен хват','Трицепс',45,'',''],['Разгъване над глава','Трицепс',14,'s','Разгъване на скрипец'],
['Клек с щанга','Крака',70,'kb','Преса за крака'],['Преса за крака','Крака',120,'',''],['Напади','Крака',12,'k','Глутеус мост'],['Български клек','Крака',10,'k','Хип тръст'],['Румънска тяга','Крака',60,'b','Сгъване за задно бедро'],['Сгъване за задно бедро','Крака',35,'',''],['Разгъване за квадрицепс','Крака',40,'k','Сгъване за задно бедро'],['Прасци прав','Крака',60,'',''],
['Хип тръст','Седалище',70,'',''],['Глутеус мост','Седалище',0,'',''],['Абдукция на машина','Седалище',40,'',''],
['Планк','Корем',0,'',''],['Повдигане на крака от вис','Корем',0,'',''],['Коремни преси','Корем',0,'',''],['Руско усукване','Корем',0,'',''],
['Гребен ергометър','Кардио',0,'',''],['Колело','Кардио',0,'',''],['Пътека — изкачване','Кардио',0,'',''],['Бърпита','Кардио',0,'k','Колело']
].map(([n,g,b,risk,alt])=>({n,g,b,risk,alt,builtin:true}));
// The Fortivs catalogue (exercises.js). A built-in above that is the same exercise under another name keeps
// its name (history and templates use it) and its risk flags, and takes the Fortivs facets; the Fortivs row goes.
const SAME={'Лежанка на наклон с дъмбели':'Наклонена лежанка с дъмбели','Флайс с дъмбели':'Разтваряне с дъмбели','Кросоувър':'Кросоувър на скрипец','Кофички':'Кофички за гърди','Лицеви опори':'Лицева опора','Набирания':'Набиране','Скрипец към гърди':'Вертикален скрипец','Гребане с дъмбел с опора':'Гребане с дъмбел с една ръка','Долен скрипец':'Гребане на долен скрипец от седеж','Хиперекстензии':'Хиперекстензия','Военна преса':'Раменна преса с щанга','Раменна преса с дъмбели':'Раменна преса с дъмбели от седеж','Лендмайн преса':'Ландмайн преса','Странично разтваряне':'Странично повдигане с дъмбели','Предно повдигане':'Предно повдигане с дъмбели','Лицеви дърпания':'Придърпване към лицето','Чук':'Сгъване тип чук','Разгъване на скрипец':'Разгъване за трицепс на скрипец','Разгъване над глава':'Разгъване над главата с дъмбел','Преса за крака':'Лег преса','Напади':'Напади с дъмбели','Румънска тяга':'Румънска мъртва тяга','Сгъване за задно бедро':'Сгъване на краката от лег','Разгъване за квадрицепс':'Разгъване на краката на машина','Прасци прав':'Повдигане на прасците от стоеж','Хип тръст':'Хип тръст с щанга','Глутеус мост':'Седалищен мост','Абдукция на машина':'Абдуктори на машина','Повдигане на крака от вис':'Повдигане на краката от вис','Коремни преси':'Коремна преса','Руско усукване':'Руско завъртане','Колело':'Стационарен велосипед','Пътека — изкачване':'Ходене на наклонена пътека','Бърпита':'Бърпи'};
const FXK=['n','en','g','eq','m1','m2','mech','lvl','mv','force','lat','disc','load','imp'];
const FXA=FX.map(row=>{const e={b:0,risk:'',alt:'',builtin:true};FXK.forEach((k,i)=>{if(row[i])e[k]=row[i]});e.m=[...(e.m1||'').split(','),...(e.m2||'').split(',')].filter(Boolean);return e});
const BASE=(()=>{const by=new Map(FXA.map(e=>[e.n,e])),used=new Set();
 for(const b of BUILTIN){const f=by.get(SAME[b.n]||b.n);if(f){used.add(f);const{n,g,b:_,risk,alt,builtin,...facets}=f;Object.assign(b,facets);if(n!==b.n)b.aka=n}}
 return [...BUILTIN,...FXA.filter(f=>!used.has(f))];
})();
// built-ins minus the hidden ones, plus the coach's own (rows in `exercises`)
let CAT=BASE,EX={};
function rebuildCat(){
 const own=S.exercises,hid=new Set(own.filter(e=>e.hidden).map(e=>e.name)),bn=new Set(BASE.map(e=>e.n));
 CAT=[...BASE.filter(e=>!hid.has(e.n)),...own.filter(e=>!e.hidden&&!bn.has(e.name)).map(e=>({n:e.name,g:e.grp,b:0,risk:e.risk||'',alt:e.alt||'',id:e.id}))];
 EX=Object.fromEntries([...BASE,...CAT].map(e=>[e.n,e]));
}
const RISK={k:/колян|мениск/i,b:/кръст(?!н)|гръбна|дисков|херни|лумб/i,s:/рамо|рамен|ротатор|ключиц/i,e:/лак[ъо]т|лакт/i};
const RN={k:'коляно',b:'кръст',s:'рамо',e:'лакът'};
const risks=t=>Object.keys(RISK).filter(k=>RISK[k].test(t||''));
function safeEx(n,rs,depth=0){
 const e=EX[n];if(!e||!rs.length||depth>3)return{n};
 const hit=rs.find(r=>e.risk.includes(r));if(!hit)return{n};
 const alt=e.alt||CAT.find(x=>x.g===e.g&&x.n!==n&&!rs.some(r=>x.risk.includes(r)))?.n;
 if(!alt)return{n};
 return{n:safeEx(alt,rs,depth+1).n,r:RN[hit]};
}
const parseReps=s=>{const m=String(s).match(/(\d+)(?:\s*[-–]\s*(\d+))?/);const lo=+(m?.[1])||10;return{lo,hi:+(m?.[2]||lo),unit:/мин/.test(s)?'мин':/сек/.test(s)?'сек':'повт.'}};
const fmtSet=(s,u)=>u!=='повт.'?`${s.r} ${u}`:s.kg?`${num(s.kg)}×${s.r}`:`${s.r} повт.`;

const METHODS=['В брой','Карта','Банков превод'];
const KINDS=['Тренировка','Масаж','Консултация'];
const ST={planned:'Планиран',done:'Проведен',cancel:'Отменен'};
const SK={training:'Тренировки',massage:'Масаж',plan:'План',other:'Друго'};
// which service kinds an appointment kind can be billed as
const APK={'Масаж':['massage'],'Консултация':['plan','other']};
const GOALS=['Отслабване','Покачване на мускулна маса','Сила','Тонус и форма','Здраве и подвижност','Подготовка за състезание'];
const EXPS=['Начинаещ','Средно напреднал','Напреднал'];
const GK=g=>/отслаб/i.test(g)?'loss':/маса|мускул/i.test(g)?'mass':/сил/i.test(g)?'strength':/тонус|форма/i.test(g)?'tone':'health';
const STARTER=[['Неограничена месечна карта','training',120,null,30],['12 тренировки','training',80,12,30],['8 тренировки','training',60,8,30],['Индивидуална тренировка','training',10,1,30],['Масаж гръб','massage',31,1,null],['Масаж цяло тяло','massage',52,1,null],['Масаж лимфен дренаж','massage',31,1,null],['Антицелулитен масаж — пакет','massage',205,10,60],['Антицелулитен масаж — единично','massage',31,1,null],['Хранителен план','plan',50,null,null],['Тренировъчен режим','plan',50,null,null]];

const TPL=[
 {id:'t1',name:'Сплит 4 дни — мускулна маса',days:[
  ['Гърди и трицепс',[['Лежанка с щанга',4,'6-8'],['Лежанка на наклон с дъмбели',3,'8-10'],['Кросоувър',3,'10-12'],['Френско разгъване',3,'8-10'],['Разгъване на скрипец',3,'10-12']]],
  ['Гръб и бицепс',[['Набирания',4,'6-8'],['Гребане с щанга',4,'8-10'],['Долен скрипец',3,'10-12'],['Сгъване с щанга',3,'8-10'],['Чук',3,'10-12']]],
  ['Крака',[['Клек с щанга',4,'6-8'],['Румънска тяга',3,'8-10'],['Преса за крака',3,'10-12'],['Сгъване за задно бедро',3,'10-12'],['Прасци прав',4,'12-15']]],
  ['Рамо и корем',[['Военна преса',4,'6-8'],['Странично разтваряне',4,'12-15'],['Лицеви дърпания',3,'12-15'],['Повдигане на крака от вис',3,'10-12'],['Планк',3,'45 сек']]]]},
 {id:'t2',name:'Цяло тяло 3 дни — начинаещи',days:[
  ['Цяло тяло А',[['Преса за крака',3,'10-12'],['Лежанка с дъмбели',3,'10-12'],['Скрипец към гърди',3,'10-12'],['Странично разтваряне',2,'12-15'],['Планк',3,'30 сек']]],
  ['Цяло тяло Б',[['Хип тръст',3,'10-12'],['Гребане с дъмбел с опора',3,'10-12'],['Раменна преса с дъмбели',3,'10-12'],['Сгъване с дъмбели',2,'10-12'],['Разгъване на скрипец',2,'10-12']]],
  ['Цяло тяло В',[['Напади',3,'10-12'],['Лежанка на наклон с дъмбели',3,'10-12'],['Долен скрипец',3,'10-12'],['Лицеви дърпания',2,'12-15'],['Коремни преси',3,'15-20']]]]},
 {id:'t3',name:'Отслабване 3 дни — сила и кондиция',days:[
  ['Долна част и кардио',[['Клек с щанга',3,'12-15'],['Хип тръст',3,'12-15'],['Напади',3,'10-12'],['Абдукция на машина',3,'15-20'],['Гребен ергометър',1,'10 мин']]],
  ['Горна част и кардио',[['Лежанка с дъмбели',3,'12-15'],['Скрипец към гърди',3,'12-15'],['Раменна преса с дъмбели',3,'10-12'],['Долен скрипец',3,'12-15'],['Колело',1,'15 мин']]],
  ['Кръгова за цяло тяло',[['Преса за крака',3,'15-20'],['Лицеви опори',3,'10-12'],['Гребане с дъмбел с опора',3,'12-15'],['Руско усукване',3,'20'],['Бърпита',3,'10']]]]},
 {id:'t4',name:'Сила 3 дни — 5×5',days:[
  ['Клек и лежанка',[['Клек с щанга',5,'5'],['Лежанка с щанга',5,'5'],['Гребане с щанга',3,'8'],['Планк',3,'45 сек']]],
  ['Тяга и преса',[['Мъртва тяга',3,'5'],['Военна преса',5,'5'],['Набирания',3,'6-8'],['Повдигане на крака от вис',3,'10-12']]],
  ['Обемен ден',[['Клек с щанга',3,'8'],['Лежанка с тесен хват',3,'8'],['Долен скрипец',3,'10'],['Хип тръст',3,'10']]]]}
].map(t=>({id:t.id,name:t.name,repeat:true,builtin:true,days:t.days.map(([name,ex])=>({name,wd:null,bl:ex.map(([n,sets,reps])=>({rest:90,ex:[{n,g:BUILTIN.find(e=>e.n===n).g,sets,reps,kg:0}]}))}))}));
const allTpl=()=>[...TPL,...S.templates];
const tplProg=t=>({name:t.name,repeat:true,days:clone(t.days).map(d=>({...d,id:uid()}))});

/* ---------- store: Supabase rows in memory ---------- */
// S.<key> holds the rows of table TB[key]; rows are snake_case as in the DB.
const TB={clients:'clients',services:'services',coupons:'coupons',sales:'sales',payments:'payments',appts:'appointments',workouts:'workouts',measures:'measures',exercises:'exercises',templates:'templates',photos:'photos',routines:'routines',live:'workouts'};
let S=null,me=null;
const mfa={on:null,pending:null}; // on: id of the verified TOTP factor
const snap=new Map(); // id → last saved JSON, for rollback when a write fails
const keep=r=>{snap.set(r.id,JSON.stringify(r));return r};
async function selectAll(t){
 const out=[];for(let from=0;;from+=1000){const{data,error}=await sb.from(t).select('*').order('id').range(from,from+999);if(error)throw error;out.push(...data);if(data.length<1000)return out}
}
async function loadAll(){
 const keys=Object.keys(TB).filter(k=>k!=='live'),res=await Promise.all(keys.map(k=>selectAll(TB[k])));
 const n={};keys.forEach((k,i)=>n[k]=res[i]);n.live=n.workouts.filter(w=>w.status==='live');n.workouts=n.workouts.filter(w=>w.status!=='live');S=n;snap.clear();[...keys,'live'].forEach(k=>S[k].forEach(keep));
 if(!S.services.length&&!S.sales.length&&!S.clients.length)for(const[i,[name,kind,price,sessions,valid_days]]of STARTER.entries())await db.save('services',{id:uid(),name,kind,price,sessions,valid_days,active:true,sort:i});
 rebuildCat();
}
const db={
 // upsert one row; the caller may already have mutated it in S. On failure the row goes back to its last saved state.
 async save(k,row){
  const arr=S[k];if(!arr.includes(row))arr.push(row);
  const{data,error}=await sb.from(TB[k]).upsert(row).select().single();
  if(error){console.error(error);const old=snap.get(row.id);if(old){for(const f in row)delete row[f];Object.assign(row,JSON.parse(old))}else arr.splice(arr.indexOf(row),1);toast('Неуспешен запис — провери връзката.');render();return false}
  Object.assign(row,data);keep(row);return true;
 },
 async del(k,id){
  const arr=S[k],i=arr.findIndex(r=>r.id===id);if(i<0)return true;const[row]=arr.splice(i,1);
  const{error}=await sb.from(TB[k]).delete().eq('id',id);
  if(error){console.error(error);arr.splice(i,0,row);toast('Неуспешно изтриване — провери връзката.');render();return false}
  snap.delete(id);return true;
 }
};

const byId=id=>S.clients.find(c=>c.id===id);
const svcById=id=>S.services.find(s=>s.id===id);
const name=c=>c?`${c.first} ${c.last}`.trim():'—';
const wOf=cid=>S.workouts.filter(w=>w.client_id===cid).sort((a,b)=>b.date.localeCompare(a.date)||b.t-a.t);
const msOf=cid=>S.measures.filter(m=>m.client_id===cid).sort((a,b)=>a.date.localeCompare(b.date));
const byTime=(a,b)=>a.time.localeCompare(b.time);
const byDT=(a,b)=>(a.date+a.time).localeCompare(b.date+b.time);
const lastTop=(c,n)=>{for(const w of wOf(c.id)){const x=flat(w.bl).find(x=>x.n===n);if(x)return Math.max(...x.sets.map(s=>s.kg))}return null};

/* ---------- sales: what a client bought, what's used, what's owed ---------- */
const salesOf=cid=>S.sales.filter(s=>s.client_id===cid).sort((a,b)=>a.start.localeCompare(b.start)||a.created_at?.localeCompare(b.created_at||'')||0);
const useMap=()=>{const m={};for(const w of S.workouts)if(w.sale_id)m[w.sale_id]=(m[w.sale_id]||0)+1;for(const a of S.appts)if(a.sale_id&&a.status==='done')m[a.sale_id]=(m[a.sale_id]||0)+1;return m};
const paidOf=s=>sum(S.payments.filter(p=>p.sale_id===s.id),p=>p.amount);
function info(s){
 const used=saleUsage(s,S.workouts,S.appts),st=saleState(s,used,TODAY),paid=paidOf(s),debt=debtOf(s,S.payments),daysLeft=s.end?diffD(TODAY,s.end):null;
 const state=st.left!=null&&st.left<=0?['Изчерпан','warn']:st.expired?['Изтекъл','bad']:((st.left!=null&&st.left<=2)||(daysLeft!=null&&daysLeft<=5))?['Изтича','warn']:['Активен','ok'];
 return{s,used,...st,paid,debt,daysLeft,state};
}
const counts=s=>s.kind==='training'||(s.kind==='massage'&&(s.sessions==null||s.sessions>1));
// the punch cards worth showing: every active pack, or the latest training one when nothing training is active
function cards(cid){
 const ss=salesOf(cid).filter(counts).map(info),act=ss.filter(i=>i.active);
 if(!act.some(i=>i.s.kind==='training')){const lt=ss.filter(i=>i.s.kind==='training').pop();if(lt)act.unshift(lt)}
 return act.sort((a,b)=>(a.s.kind==='training'?0:1)-(b.s.kind==='training'?0:1));
}
const mainCard=cid=>{const c=cards(cid)[0];return c?.s.kind==='training'?c:null};
const clientDebt=cid=>sum(salesOf(cid),s=>debtOf(s,S.payments));
function stat(c){
 const card=mainCard(c.id),debt=clientDebt(c.id),paid=sum(S.payments.filter(p=>p.client_id===c.id&&p.sale_id),p=>p.amount);
 const state=card?card.state:['Без карта','n'];
 const pay=debt<=0?['Платен','ok']:paid>0?['Частично платен','warn']:['Неплатен','bad'];
 return{card,debt,state,pay};
}
const cardLine=i=>i?`${esc(i.s.name)} · ${i.left==null?pl(i.used,'посещение','посещения'):`${i.used} от ${i.s.sessions}`}`:'Без активна карта';
function newSale(c,svc,o={}){
 const start=o.start||TODAY;
 return{id:uid(),client_id:c.id,service_id:svc?.id||null,name:svc?.name||o.name||'Услуга',kind:svc?.kind||'other',sessions:svc?svc.sessions:null,list_price:Number(svc?.price||0),coupon_id:null,discount:0,price:Number(svc?.price||0),start,end:svc?.valid_days?addD(start,svc.valid_days-1):null,note:o.note||''};
}

/* ---------- training logic (plain rules) ---------- */
function applyClient(prog,c){
 const rs=risks(c.card.limits),swaps=[];
 prog.days.forEach(d=>{d.id=uid();d.bl.forEach(b=>b.ex=b.ex.map(e=>{
  const s=safeEx(e.n,rs);
  if(s.n!==e.n){swaps.push(`${e.n} → ${s.n} (${s.r})`);e={...e,n:s.n,g:EX[s.n]?.g||e.g,note:`вместо ${e.n} — ${s.r}`}}
  const lt=lastTop(c,e.n);return{...e,kg:lt!=null?lt:(e.kg||0)};
 }))});
 return{prog,swaps};
}
function riskyIn(prog,c){const rs=risks(c.card.limits),out=[];prog.days.forEach(d=>flat(d.bl).forEach(e=>{const r=rs.find(r=>EX[e.n]?.risk.includes(r));if(r)out.push(`${e.n} е рисково при ограничение „${RN[r]}“`)}));return out}
function nextIdx(c){
 const p=c.program;if(!p?.days?.length)return -1;
 const ws=wOf(c.id),last=ws.find(w=>p.days.some(d=>d.id===w.day_id)),wd=pd(TODAY).getDay();
 if(p.repeat){const i=p.days.findIndex(d=>d.wd===wd);if(i>=0&&!(last&&last.date===TODAY&&last.day_id===p.days[i].id))return i}
 return last?(p.days.findIndex(d=>d.id===last.day_id)+1)%p.days.length:0;
}
function suggest(c,e){
 const t=parseReps(e.reps),past=[];
 for(const w of wOf(c.id)){const x=flat(w.bl).find(x=>x.n===e.n);if(x)past.push(x);if(past.length===2)break}
 const step=['Крака','Седалище'].includes(EX[e.n]?.g||e.g)?5:2.5;
 if(!past.length)return{kg:e.kg||0,r:t.hi,why:e.kg?'Първи път — тежестта от програмата':'Първи път — определи тежестта',last:''};
 const L=past[0],top=Math.max(...L.sets.map(s=>s.kg)),best=Math.max(...L.sets.map(s=>s.r)),last=L.sets.map(s=>fmtSet(s,t.unit)).join(', ');
 if(t.unit!=='повт.')return{kg:top,r:best,why:'Задръж времето',last};
 const hitTop=L.sets.every(s=>s.r>=t.hi),hitLo=L.sets.every(s=>s.r>=t.lo);
 if(!top)return{kg:0,r:hitTop?best+1:best,why:hitTop?'Всички серии на горната граница — +1 повторение':'Задръж и добави повторения',last};
 if(hitTop)return{kg:top+step,r:t.lo,why:`Всички серии на ${t.hi} — +${num(step)} кг`,last};
 if(hitLo)return{kg:top,r:Math.min(t.hi,best+1),why:'В диапазона — същата тежест, +1 повторение',last};
 if(past[1]?.sets.some(s=>s.r<t.lo))return{kg:r25(top*.9),r:t.lo,why:'Два пъти под долната граница — 10% по-леко',last};
 return{kg:top,r:t.lo,why:'Под долната граница — повтори същата тежест',last};
}
const e1rm=s=>s.kg*(1+s.r/30);
function liftSeries(c,n){return wOf(c.id).slice().reverse().map(w=>{const x=flat(w.bl).find(x=>x.n===n);return x&&{d:w.date,v:+Math.max(...x.sets.map(e1rm)).toFixed(1)}}).filter(p=>p&&p.v>0)}
function topLifts(c,k){const cnt={};wOf(c.id).forEach(w=>flat(w.bl).forEach(x=>{if(x.sets.some(s=>s.kg>0))cnt[x.n]=(cnt[x.n]||0)+1}));return Object.keys(cnt).sort((a,b)=>cnt[b]-cnt[a]).slice(0,k)}
function analysis(c){
 const out=[],ms=msOf(c.id),gk=GK(c.card.goal);
 if(ms.length>1){const a=ms[0],b=ms[ms.length-1],wk=Math.max(1,diffD(a.date,b.date)/7);
  if(a.w&&b.w){const dw=b.w-a.w;out.push(`Тегло ${sign(dw)} кг за ${Math.round(wk)} седмици (${sign(dw/wk,2)} кг на седмица).`);
   const good=gk==='loss'?dw<0:gk==='mass'?dw>0:true;
   if(!good)out.push(gk==='loss'?'Теглото не намалява — провери храненето и броя тренировки.':'Теглото не расте — нужен е калориен излишък.')}
  if(a.fat&&b.fat)out.push(`Телесни мазнини ${num(a.fat)}% → ${num(b.fat)}%.`);
  if(a.muscle&&b.muscle&&a.waist&&b.waist)out.push(`Мускулна маса ${sign(b.muscle-a.muscle)} кг, талия ${sign(b.waist-a.waist)} см.`);
 }
 const plan=c.program?.days.filter(d=>d.wd!=null).length||c.program?.days.length||3,w4=S.workouts.filter(w=>w.client_id===c.id&&diffD(w.date,TODAY)<28).length;
 out.push(`Посещаемост ${num(w4/4)} тренировки на седмица при план ${plan}.`);
 for(const n of topLifts(c,2)){const s=liftSeries(c,n);if(s.length>1){const f=s[0].v,l=s[s.length-1].v;out.push(`${n}: изчислен максимум ${num(f)} → ${num(l)} кг (${sign((l/f-1)*100,0)}%).`)}}
 return out;
}

/* ---------- small UI pieces ---------- */
const LOGO='<img src="logo.png" alt="" width="26" height="33">';
const cap=s=>s?s[0].toUpperCase()+s.slice(1):s;
const empty=(t,a='')=>`<div class="empty"><p>${t}</p>${a}</div>`;
const chip=(t,cls='')=>`<span class="chip ${cls}">${t}</span>`;
const stt=(t,c)=>`<span class="st ${c}">${t}</span>`;
const hd=(t,r='')=>`<div class="hd"><h2>${t}</h2>${r}</div>`;
const score=(cells,cls='s4')=>`<div class="score ${cls}">${cells.map(([v,l,c])=>`<div><b class="${c||''}${/^0\D*$/.test(String(v))?' z':''}">${v}</b><span>${l}</span></div>`).join('')}</div>`;
let stamp=null; // last saved workout: its cell stamps in for a moment
function punch(used,total,big,o={}){
 if(total==null)return `<p class="unl${big?' big':''}">${big?`<b>${used}</b> `:''}${big?(used===1?'посещение':'посещения'):pl(used,'посещение','посещения')} · неограничено</p>`;
 const n=Math.max(total,used+(o.next?1:0)),st=stamp&&stamp.sale===o.sale&&Date.now()-stamp.t<1500?stamp.i:-1;let h='';
 for(let i=0;i<n;i++)h+=`<i class="${i<used?(i>=total?'x':'u'):o.next&&i===used?'n':''}${i===st?' new':''}">${big?i+1:''}</i>`;
 const cols=n<=6?n:[6,5,4].find(c=>n%c===0)||6;
 return `<div class="${big?'punch':'pmini'}" role="img" aria-label="Използвани ${used} от ${total}" style="--c:${cols};--cw:${n<=15?n:cols}">${h}</div>`;
}
const cardPunch=(i,big,o={})=>i?punch(i.used,i.s.sessions,big,{sale:i.s.id,...o}):'';
const dh=(t,s='')=>`<div class="dh"><div class="dt"><h2>${t}</h2>${s?`<small>${s}</small>`:''}</div><button class="ib" data-act="close" aria-label="Затвори" autofocus>${I('x')}</button></div>`;
const purl={}; // storage path → signed URL
const photo=(p,del=true)=>`<figure class="pho"><div class="pic"><img data-path="${esc(p.path)}" ${purl[p.path]?`src="${esc(purl[p.path])}"`:''} alt="${esc(p.label)}"></div><figcaption>${esc(p.label)} · ${fD(p.date)}</figcaption>${del?`<button class="ib" data-act="delPhoto" data-id="${p.id}" aria-label="Изтрий снимката">${I('x',16)}</button>`:''}</figure>`;
async function signPhotos(){
 const imgs=[...document.querySelectorAll('img[data-path]:not([src])')],paths=[...new Set(imgs.map(i=>i.dataset.path))];if(!paths.length)return;
 const{data}=await sb.storage.from('photos').createSignedUrls(paths,3600);
 (data||[]).forEach(d=>{if(d.signedUrl)purl[d.path]=d.signedUrl});
 imgs.forEach(i=>{const u=purl[i.dataset.path];if(u)i.src=u});
}
const photosOf=cid=>S.photos.filter(p=>p.client_id===cid).sort((a,b)=>a.date.localeCompare(b.date));
function tlRow(a,next){
 const c=byId(a.client_id),end=fromMin(toMin(a.time)+a.dur),svc=svcById(a.service_id);
 const sub=(svc?svc.name:a.kind)+(a.status==='done'?' · проведен':a.status==='cancel'?' · отменен':next?' · следващ':'');
 return `<div class="tl ${a.status}${next?' next':''}${a.kind==='Масаж'?' mas':''}"><button class="tl-b" data-act="appt" data-id="${a.id}"><span class="tl-t"><b>${a.time}</b><small>до ${end}</small></span><span class="tl-c"><b>${esc(name(c))}</b><small>${esc(sub)}</small></span></button>${a.status==='planned'&&a.kind==='Тренировка'?`<button class="btn sm${next?' pri':''}" data-act="logAppt" data-id="${a.id}">${I('play',15)}Започни</button>`:a.status==='planned'?`<button class="btn sm" data-act="apDone" data-id="${a.id}">${I('check',15)}Проведен</button>`:a.status==='done'?`<span class="tl-ok" aria-hidden="true">${I('check',18)}</span>`:''}</div>`;
}
function alerts(){
 const out=[];
 for(const c of S.clients){if(c.archived)continue;const st=stat(c),i=st.card,t=[];let lv='warn',act='sale',btn='Поднови';
  if(st.debt>0){t.push(`дължи ${money(st.debt)}`);lv='bad';act='pay';btn='Плащане'}
  if(i){if(i.left!=null&&i.left<=0)t.push('картата е изчерпана');
   else if(i.expired){t.push('картата е изтекла');lv='bad'}
   else if(i.left!=null&&i.left<=2)t.push(`${i.left===1?'остава':'остават'} ${pl(i.left,'тренировка','тренировки')}`);
   else if(i.daysLeft!=null&&i.daysLeft<=5)t.push(`изтича след ${pl(i.daysLeft,'ден','дни')}`)}
  if(t.length){t[0]=cap(t[0]);out.push([lv,c,t.join(' · '),act,btn])}
 }
 return out.sort((a,b)=>(a[0]==='bad'?0:1)-(b[0]==='bad'?0:1));
}

/* ---------- charts ---------- */
const CH={};
function drawCharts(){document.querySelectorAll('svg[data-c]').forEach(svg=>{const o=CH[svg.dataset.c];if(o)svg.innerHTML=lineSVG(svg.clientWidth||320,+svg.getAttribute('height'),o.pts,o.unit)})}
function lineSVG(W,H,pts,unit){
 if(pts.length<2)return `<text x="0" y="${H/2}" fill="var(--dim)" font-size="15">Нужни са поне две стойности</text>`;
 const pl=2,pr=2,pt=30,pb=26,xs=pts.map(p=>pd(p.d).getTime()),ys=pts.map(p=>p.v);
 const x0=Math.min(...xs),x1=Math.max(...xs);let y0=Math.min(...ys),y1=Math.max(...ys);const py=(y1-y0)*.18||1;y0-=py;y1+=py;
 const X=t=>pl+(t-x0)/(x1-x0||1)*(W-pl-pr),Y=v=>pt+(1-(v-y0)/(y1-y0))*(H-pt-pb);
 const d=pts.map((p,i)=>`${i?'L':'M'}${X(xs[i]).toFixed(1)},${Y(p.v).toFixed(1)}`).join('');
 const f=pts[0],l=pts[pts.length-1],grid=[0,1,2,3].map(k=>{const y=pt+k*(H-pt-pb)/3;return `<line x1="0" x2="${W}" y1="${y}" y2="${y}" stroke="var(--rule)" stroke-width="1"/>`}).join('');
 return `${grid}<path d="${d}" fill="none" stroke="var(--v)" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>${pts.length<40?pts.map((p,i)=>`<rect x="${(X(xs[i])-3).toFixed(1)}" y="${(Y(p.v)-3).toFixed(1)}" width="6" height="6" fill="var(--bg)" stroke="var(--v)" stroke-width="2"/>`).join(''):''}
 <text x="0" y="${H-6}" font-size="13" fill="var(--dim)">${fD(f.d)}</text><text x="${W}" y="${H-6}" font-size="13" fill="var(--dim)" text-anchor="end">${fD(l.d)}</text>
 <text x="${Math.max(0,X(xs[0]))}" y="${Y(f.v)-12}" font-size="14" fill="var(--mute)">${num(f.v)}</text><text x="${W-pr}" y="${Math.max(20,Y(l.v)-12)}" font-size="22" fill="var(--ink)" text-anchor="end" font-family="Yeseva One,serif">${num(l.v)} ${unit}</text>`;
}

/* ---------- views ---------- */
let cq='',cf='all',pm='w',px='',cal={d:TODAY,m:'day'};
const wide=matchMedia('(min-width:1100px)');
const live=()=>S.clients.filter(c=>!c.archived);

function vLogin(err=''){
 return `<div class="login"><form id="lf" class="login-f"><div class="brand big">${LOGO}<b>Тимов</b></div><h1>Вход</h1>
 <label>Потребител<input name="u" autocomplete="username" autocapitalize="none" required autofocus></label>
 <label>Парола<input name="p" type="password" autocomplete="current-password" required></label>
 ${err?`<p class="err" role="alert">${esc(err)}</p>`:''}<button class="btn pri wide" data-act="login">Вход</button></form></div>`;
}
function vCode(err=''){
 return `<div class="login"><form id="lf" class="login-f"><div class="brand big">${LOGO}<b>Тимов</b></div><h1>Код за вход</h1>
 <p class="mute" style="margin:0">Отвори приложението за кодове на телефона и въведи 6-цифрения код за „Тимов“.</p>
 <label>Код<input name="code" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6}" maxlength="6" required autofocus></label>
 ${err?`<p class="err" role="alert">${esc(err)}</p>`:''}<button class="btn pri wide" data-act="mfaLogin">Потвърди</button><button class="btn ghost wide" type="button" data-act="mfaOut">Изход</button></form></div>`;
}
function vToday(){
 const ap=S.appts.filter(a=>a.date===TODAY).sort(byTime),act=ap.filter(a=>a.status!=='cancel');
 const psum=f=>sum(S.payments.filter(f),p=>p.amount),m=TODAY.slice(0,7),d=pd(TODAY);
 const debts=live().map(c=>clientDebt(c.id)),debt=sum(debts,x=>x),debtN=debts.filter(x=>x>0).length,al=alerts();
 const nowM=new Date().getHours()*60+new Date().getMinutes(),nx=ap.find(a=>a.status==='planned'&&toMin(a.time)+a.dur>nowM)||ap.find(a=>a.status==='planned');
 const lead=nx?`Следващ час: <b>${esc(name(byId(nx.client_id)))}</b> в ${nx.time}.`:act.length?`Всички ${pl(act.length,'час','часа')} за днес са минали.`:'Днес няма записани часове.';
 return `<div class="mbrand brand">${LOGO}<b>Тимов</b><a class="ib" href="#settings" aria-label="Настройки" style="margin-left:auto">${I('gear',22)}</a></div>
 <header class="top"><div><h1>${cap(WDF[d.getDay()])}, ${d.getDate()} ${MF[d.getMonth()]}</h1><p class="lead">${lead}</p></div><button class="btn pri" data-act="logPick">${I('dumb')}Запиши тренировка</button></header>
 ${score([[act.length,act.length===1?'час днес':'часа днес'],[money(psum(p=>p.date===TODAY)),'приход днес'],[money(psum(p=>p.date.slice(0,7)===m)),'приход за '+MF[d.getMonth()]],[money(debt),`неплатени · ${pl(debtN,'клиент','клиента')}`,debt?'bad':'']])}
 <div class="grid2">
  ${al.length?`<section class="sec">${hd('Внимание',`<span class="cnt bad">${al.length}</span>`)}<ul class="ledger">${al.map(([lv,c,t,a,b])=>`<li class="lr"><a class="lr-m" href="#c-${c.id}"><b>${esc(name(c))}</b><span class="st ${lv}">${t}</span></a><button class="btn sm" data-act="${a}" data-id="${c.id}">${b}</button></li>`).join('')}</ul></section>`:''}
  <section class="sec">${hd('График днес','<a class="btn ghost sm" href="#calendar">Седмицата</a>')}${act.length?act.map(a=>tlRow(a,a===nx)).join(''):empty('Няма часове днес.',`<button class="btn sm" data-act="newAppt">${I('plus',16)}Нов час</button>`)}</section>
  ${al.length?'':`<section class="sec">${hd('Внимание')}${S.clients.length?`<p class="okline">${I('check',18)}Няма дългове и изтичащи карти.</p>`:empty('Още няма клиенти.',`<button class="btn sm pri" data-act="newClient">${I('plus',16)}Нов клиент</button>`)}</section>`}
 </div>`;
}

function clientList(sel){
 const q=cq.trim().toLowerCase();
 const L=live().filter(c=>(name(c)+' '+c.phone).toLowerCase().includes(q)).filter(c=>{const st=stat(c);return cf==='debt'?st.debt>0:cf==='exp'?st.card&&st.state[0]!=='Активен':true}).sort((a,b)=>a.first.localeCompare(b.first,'bg'));
 if(!L.length)return S.clients.length?empty('Няма клиенти по този филтър.'):empty('Още няма клиенти.',`<button class="btn sm pri" data-act="newClient">${I('plus',16)}Нов клиент</button>`);
 return `<ul class="ledger">${L.map(c=>{const st=stat(c),i=st.card,fl=(st.debt>0?stt(st.pay[0],st.pay[1]):'')+(i&&st.state[0]!=='Активен'?stt(st.state[0],st.state[1]):'');
  return `<li><a class="lr" href="#c-${c.id}" ${c.id===sel?'aria-current="page"':''}><span class="lr-m"><b>${esc(name(c))}</b><small>${cardLine(i)}</small>${cardPunch(i,false)}${fl?`<span class="sts" style="margin-top:8px">${fl}</span>`:''}</span>${i&&i.left!=null?`<span class="lr-n"><b>${Math.max(0,i.left)}</b><small>остават</small></span>`:''}</a></li>`}).join('')}</ul>`;
}
function listCol(sel){
 return `<div class="search">${I('search',18)}<input id="cq" type="search" placeholder="Търси по име или телефон" value="${esc(cq)}" aria-label="Търсене на клиент"></div><div class="chips" style="margin:12px 0 6px">${[['all','Всички'],['debt','Дължат'],['exp','Изтичащи']].map(([k,t])=>`<button class="chip ${cf===k?'on':''}" data-act="cf" data-x="${k}">${t}</button>`).join('')}</div><div id="clist">${clientList(sel)}</div>`;
}
function vClients(){
 const debtN=live().filter(c=>clientDebt(c.id)>0).length;
 const head=`<header class="top"><div><h1>Клиенти</h1><p class="lead">${pl(live().length,'клиент','клиента')}${debtN?` · <b>${debtN}</b> с неплатена сума`:''}</p></div><button class="btn pri" data-act="newClient">${I('plus')}Нов клиент</button></header>`;
 return wide.matches?`<div class="split"><div class="list-col">${listCol()}</div><div class="prof">${head}<p class="mute">${S.clients.length?'Избери клиент от списъка вляво.':'Добави първия си клиент.'}</p></div></div>`:head+listCol();
}

const TABS=[['overview','Преглед'],['card','Картон'],['program','Програма'],['history','История'],['progress','Прогрес'],['money','Плащания']];
function vClient(id,tab){
 const c=byId(id);if(!c)return empty('Няма такъв клиент.');
 const st=stat(c),i=st.card;
 const body={overview:tOverview,card:tCard,program:tProgram,history:tHistory,progress:tProgress,money:tMoney}[tab]||tOverview;
 return `<div class="split"><div class="list-col">${listCol(id)}</div><div class="prof">
 <a class="btn ghost sm back" href="#clients">${I('left',18)}Клиенти</a>
 <header class="ph"><div><h1>${esc(name(c))}</h1><p class="meta">${esc(c.card.goal||'')}${c.card.exp?' · '+esc(c.card.exp):''}</p><div class="sts" style="margin-top:14px">${stt(st.state[0],st.state[1])}${st.debt>0||i?stt(st.pay[0],st.pay[1]):''}</div>${tab!=='overview'&&tab!=='money'&&i?`<div style="max-width:300px">${cardPunch(i,false)}<small class="dim">${cardLine(i)}${i.left!=null?` · остават ${Math.max(0,i.left)}`:''}</small></div>`:''}</div>
 <div class="row">${c.phone?`<a class="btn" href="tel:${esc(c.phone.replace(/\s/g,''))}">${I('phone',17)}${esc(c.phone)}</a>`:''}<button class="btn pri" data-act="log" data-id="${id}">${I('play',16)}${liveOf(id)?'Продължи тренировката':'Тренировка'}</button></div></header>
 <nav class="tabs" aria-label="Раздели на профила">${TABS.map(([k,t])=>`<a href="#c-${id}-${k}" ${k===tab?'aria-current="page"':''}>${t}</a>`).join('')}</nav>
 ${body(c,st)}</div></div>`;
}
function cardBlock(i){
 const s=i.s,lim=s.sessions!=null;
 return `<section class="cardb">${hd(esc(s.name),stt(i.state[0],i.state[1]))}
 ${score([[lim?Math.max(0,i.left):i.used,lim?`остават от ${s.sessions}`:'посещения','v'],[money(i.paid),`платено от ${money(s.price)}`],[money(i.debt),'дължи',i.debt?'bad':''],[s.end?fD(s.end):'—',s.end?(i.daysLeft>=0?`край · след ${pl(i.daysLeft,'ден','дни')}`:'изтекла'):'без срок',i.expired?'bad dt':'dt']],'s4 flat')}
 ${cardPunch(i,true)}
 <p class="hint">${i.used} използвани от ${fD(s.start)}${i.left!=null&&i.left<0?` · ${-i.left} над пакета`:''}.${s.kind==='training'?' Всяка записана тренировка запълва едно квадратче.':' Всеки проведен час запълва едно квадратче.'}</p></section>`;
}
function salesBlock(c){
 const cs=cards(c.id);
 return `${cs.length?cs.map(cardBlock).join(''):`<section>${hd('Без активна карта')}<p class="mute" style="margin:14px 0 0">Продай карта или услуга, за да се отчитат посещенията и плащанията.</p></section>`}
 <div class="row" style="margin-top:16px"><button class="btn sm pri" data-act="sale" data-id="${c.id}">${I('tag',17)}Продажба</button><button class="btn sm" data-act="pay" data-id="${c.id}">${I('wallet',17)}Плащане</button></div>`;
}
function tOverview(c){
 const i=nextIdx(c),day=i>=0?c.program.days[i]:null,ms=msOf(c.id).filter(m=>m.w),w0=ms[0],w1=ms[ms.length-1];
 const nextAp=S.appts.filter(a=>a.client_id===c.id&&a.status==='planned'&&a.date>=TODAY).sort(byDT)[0],lastW=wOf(c.id)[0];
 const w4=S.workouts.filter(w=>w.client_id===c.id&&diffD(w.date,TODAY)<28).length,mf=msOf(c.id).filter(m=>m.fat),f0=mf[0],f1=mf[mf.length-1];
 CH.ov={pts:ms.map(m=>({d:m.date,v:+m.w})),unit:'кг'};
 return `${salesBlock(c)}
 ${c.card.limits?`<div class="note sec" style="margin-top:34px">${I('alert',18)}<span><b>Ограничения.</b> ${esc(c.card.limits)}</span></div>`:''}
 <div class="cols sec">
 <section>${day?`${hd('Следваща тренировка',`<span class="mute">${esc(day.name)}</span>`)}<ul class="nx">${flat(day.bl).map(e=>{const s=suggest(c,e),u=parseReps(e.reps).unit;return `<li><span>${esc(e.n)}<small>${esc(s.why)}</small></span><b>${u==='повт.'?(s.kg?`${num(s.kg)} кг × ${s.r}`:`${s.r} повт.`):`${s.r} ${u}`}</b></li>`}).join('')}</ul><button class="btn pri wide" style="margin-top:18px" data-act="logDay" data-id="${c.id}" data-x="${day.id}">${I('play',17)}Започни по предложението</button>`
  :`${hd('Няма програма')}<p class="mute" style="margin:14px 0 16px">Без програма предложенията за следваща тренировка не работят.</p><a class="btn" href="#c-${c.id}-program">Създай програма</a>`}</section>
 <section>${hd('Прогрес',`<a class="btn ghost sm" href="#c-${c.id}-progress">Подробно</a>`)}
 ${score([[w1?num(w1.w):'—',w1?`кг · ${sign(w1.w-w0.w)} от началото`:'тегло'],[f1?num(f1.fat)+'%':'—',f1?`мазнини · ${sign(f1.fat-f0.fat)}`:'мазнини'],[w4,'тренировки за 4 седмици']],'s3 sm flat')}
 <svg class="chart" data-c="ov" height="140" style="margin-top:6px" role="img" aria-label="Тегло във времето"></svg>
 <dl class="dl" style="margin-top:20px"><div><dt>Следващ час</dt><dd>${nextAp?`${fD(nextAp.date)}, ${nextAp.time}`:'—'}</dd></div><div><dt>Последна тренировка</dt><dd>${lastW?`${fD(lastW.date)} · ${esc(lastW.day_name)}`:'—'}</dd></div><div><dt>Клиент от</dt><dd>${fD(c.created_at?.slice(0,10))}</dd></div></dl></section>
 </div>`;
}
function tCard(c){
 const k=c.card,m=msOf(c.id)[0],rs=risks(k.limits),ph=photosOf(c.id);
 return `<div class="cols">
 <section>${hd('Клиентски картон',`<span class="row" style="gap:2px"><button class="btn ghost sm" data-act="expClient" data-id="${c.id}">${I('down',17)}Експорт</button><button class="btn ghost sm" data-act="editClient" data-id="${c.id}">${I('edit',17)}Редактирай</button></span>`)}
 <dl class="dl" style="margin-top:14px"><div><dt>Възраст</dt><dd>${c.age?c.age+' г.':'—'}</dd></div><div><dt>Пол</dt><dd>${c.sex==='ж'?'Жена':c.sex==='м'?'Мъж':'—'}</dd></div><div><dt>Ръст</dt><dd>${k.height?k.height+' см':'—'}</dd></div><div><dt>Начално тегло</dt><dd>${k.weight?num(k.weight)+' кг':'—'}</dd></div><div><dt>Основна цел</dt><dd>${esc(k.goal)||'—'}</dd></div><div><dt>Тренировъчен опит</dt><dd>${esc(k.exp)||'—'}</dd></div><div><dt>Телефон</dt><dd>${esc(c.phone)||'—'}</dd></div><div><dt>Имейл</dt><dd>${esc(c.email)||'—'}</dd></div></dl></section>
 <section>${hd('Ограничения и бележки')}<div style="margin-top:16px;display:grid;gap:16px">${k.limits?`<div class="note">${I('alert',18)}<span>${esc(k.limits)}</span></div>`:'<p class="mute">Няма ограничения.</p>'}${rs.length?`<p class="hint">При готова програма приложението сменя рисковите упражнения: ${rs.map(r=>RN[r]).join(', ')}.</p>`:''}<div><p class="dim" style="font-size:13px;margin-bottom:4px">Бележки от треньора</p><p style="white-space:pre-wrap">${esc(k.notes)||'—'}</p></div></div></section>
 <section>${hd('Начални измервания',m?`<span class="mute">${fD(m.date)}</span>`:'')}${m?`<dl class="dl" style="margin-top:14px">${METRICS.map(([key,l,u])=>`<div><dt>${l}</dt><dd>${m[key]!=null?num(m[key])+' '+u:'—'}</dd></div>`).join('')}</dl>`:empty('Няма измервания.')}</section>
 <section>${hd('Снимки',`<label class="btn ghost sm">${I('camera',17)}Добави<input type="file" accept="image/*" multiple hidden data-photo="${c.id}"></label>`)}${ph.length?`<div class="photos" style="margin-top:16px">${ph.map(p=>photo(p)).join('')}</div>`:empty('Добави начални снимки отпред, отстрани и отзад.')}</section>
 </div>`;
}
// One <tbody> per block; a superset's rows carry A1, A2… and a rest line closes the block.
const restTxt=r=>r?(r>=60?`${Math.floor(r/60)}:${pad(r%60)} мин`:`${r} сек`):'без почивка';
const blRows=(bl,row)=>{const tg=ssTags(bl);return bl.map((b,i)=>`<tbody class="${tg[i]||b.iv?'ss':''}">${b.ex.map((e,k)=>row(e,tg[i]?`<i class="sst">${tg[i]}${k+1}</i>`:'')).join('')}${b.iv?`<tr class="ssr"><td colspan="9">Интервали · ${ivTxt(b.iv)}</td></tr>`:tg[i]?`<tr class="ssr"><td colspan="9">Суперсерия · почивка след кръга ${restTxt(b.rest)}</td></tr>`:''}</tbody>`).join('')};
// intervals: what the block runs, in words
const ivShort=iv=>`${iv.work}/${iv.rest} с × ${iv.rounds}`;
const ivTxt=iv=>`${restTxt(iv.work)} работа · ${iv.rest?restTxt(iv.rest)+' почивка':'без почивка'} · ${pl(iv.rounds,'кръг','кръга')}${iv.rr?` · ${restTxt(iv.rr)} между кръговете`:''}`;
function progView(c,p){
 return p.days.map(d=>`<section>${hd(esc(d.name),d.wd!=null?`<span class="mute">${WDF[d.wd]}</span>`:'')}<table class="ex">${blRows(d.bl,(e,t)=>`<tr><td>${t}${esc(e.n)}<small>${esc(e.g)}${e.note?' · '+esc(e.note):''}</small></td><td>${e.sets}×${esc(e.reps)}</td><td class="m">${e.kg?num(e.kg)+' кг':'—'}</td></tr>`)}</table><button class="btn sm" style="margin-top:14px" data-act="logDay" data-id="${c.id}" data-x="${d.id}">${I('play',15)}Започни този ден</button></section>`).join('');
}
function tProgram(c){
 const p=c.program;
 if(!p)return `${hd('Няма програма')}<p class="mute" style="margin:14px 0 18px">Започни от готова програма или от нулата.</p><div class="row"><button class="btn pri" data-act="tplPick" data-id="${c.id}">Готова програма</button><button class="btn" data-act="newProg" data-id="${c.id}">От нулата</button></div>`;
 return `<header class="top" style="margin-bottom:26px"><div><h2 style="font-size:clamp(28px,3.4vw,36px)">${esc(p.name)}</h2><p class="mute" style="margin-top:8px">${pl(p.days.length,'ден','дни')} в седмицата${p.repeat?' · повтаря се всяка седмица':''}</p></div><div class="row"><button class="btn sm" data-act="editProg" data-id="${c.id}">${I('edit',17)}Редактирай</button><button class="btn sm" data-act="tplPick" data-id="${c.id}">Готова програма</button><button class="btn sm ghost" data-act="saveTpl" data-id="${c.id}">Запази като готова</button><button class="btn sm ghost danger" data-act="delProg" data-id="${c.id}">${I('trash',16)}Премахни</button></div></header>
 <div class="cols">${progView(c,p)}</div>`;
}
function tHistory(c){
 const ws=wOf(c.id);let lastM='';
 return `<header class="top" style="margin-bottom:6px"><p class="lead" style="margin:0">${pl(ws.length,'тренировка','тренировки')} в историята</p><button class="btn pri sm" data-act="log" data-id="${c.id}">${I('plus',17)}Нова тренировка</button></header>
 ${ws.length?ws.map((w,i)=>{const d=pd(w.date),m=cap(MF[d.getMonth()])+' '+d.getFullYear(),head=m!==lastM?`<h3 class="month">${m}</h3>`:'';lastM=m;const sale=S.sales.find(s=>s.id===w.sale_id);
  return head+`<details class="wk" ${i===0?'open':''}><summary><span class="date"><b>${d.getDate()}</b><small>${WD[d.getDay()]}</small></span><span class="grow"><b>${esc(w.day_name)}</b><small>${[...new Set(flat(w.bl).map(e=>e.g))].map(esc).join(' · ')}</small></span>${I('right',18)}</summary>
  <div class="body"><div class="lines">${(t=>w.bl.map((b,i)=>b.ex.map((e,k)=>`<div class="${t[i]||b.iv?'ss':''}"><b>${t[i]?`<i class="sst">${t[i]}${k+1}</i>`:''}${esc(e.n)}</b><span>${e.sets.map(s=>fmtSet(s,parseReps(e.target).unit)).join('  ·  ')}</span></div>`).join('')+(b.iv?`<div class="ss ivl"><small>Интервали · ${ivTxt(b.iv)}</small></div>`:'')).join(''))(ssTags(w.bl))}</div>
  ${w.note?`<p class="quote"><span class="dim">Бележка: </span>${esc(w.note)}</p>`:''}
  <div class="row" style="justify-content:space-between"><small class="dim">${w.day_id?'По програмата':'Свободна тренировка'} · ${sale?esc(sale.name):'без карта'}</small><button class="btn sm ghost danger" data-act="delW" data-id="${w.id}">${I('trash',16)}Изтрий</button></div></div></details>`}).join(''):empty('Още няма тренировки.')}`;
}
const METRICS=[['w','Тегло','кг'],['fat','Мазнини','%'],['muscle','Мускулна маса','кг'],['waist','Талия','см'],['chest','Гърди','см'],['hips','Ханш','см'],['thigh','Бедро','см'],['arm','Ръка','см']];
function tProgress(c){
 const ms=msOf(c.id),M=METRICS.find(m=>m[0]===pm)||METRICS[0],lifts=topLifts(c,8);if(!lifts.includes(px))px=lifts[0]||'';
 CH.pm={pts:ms.filter(m=>m[M[0]]!=null).map(m=>({d:m.date,v:+m[M[0]]})),unit:M[2]};
 CH.px={pts:px?liftSeries(c,px):[],unit:'кг'};
 const ph=photosOf(c.id);
 return `<header class="top" style="margin-bottom:22px"><p class="lead" style="margin:0">${pl(ms.length,'измерване','измервания')}</p><button class="btn pri sm" data-act="measure" data-id="${c.id}">${I('plus',17)}Ново измерване</button></header>
 <div class="cols">
 <section>${hd(M[1])}<div class="chips sx" style="margin:14px 0 8px">${METRICS.map(([k,t])=>`<button class="chip ${k===M[0]?'on':''}" data-act="pm" data-x="${k}">${t}</button>`).join('')}</div><svg class="chart" data-c="pm" height="210" role="img" aria-label="${M[1]} във времето"></svg></section>
 <section>${hd('Сила')}${lifts.length?`<label style="margin:14px 0 8px">Изчислен максимум за едно повторение<select data-sel="px">${lifts.map(n=>`<option ${n===px?'selected':''}>${esc(n)}</option>`).join('')}</select></label><svg class="chart" data-c="px" height="180" role="img" aria-label="Сила във времето"></svg>`:empty('Няма тренировки с тежести.')}</section>
 <section>${hd('Анализ',`<span class="dim">по правила</span>`)}<ul class="nx" style="margin-top:4px">${analysis(c).map(t=>`<li><span>${esc(t)}</span></li>`).join('')}</ul></section>
 <section>${hd('Преди и след',`<label class="btn ghost sm">${I('camera',17)}Снимка<input type="file" accept="image/*" multiple hidden data-photo="${c.id}"></label>`)}${ph.length>1?`<div class="cmp">${photo(ph[0],false)}${photo(ph[ph.length-1],false)}</div>`:empty('Нужни са поне две снимки.')}</section>
 </div>
 <section class="sec">${hd('Всички измервания')}${ms.length?`<div class="scroll"><table class="t" style="min-width:640px"><thead><tr><th>Дата</th>${METRICS.map(m=>`<th class="n">${m[1]}</th>`).join('')}<th></th></tr></thead><tbody>${ms.slice().reverse().map(m=>`<tr><td>${fD(m.date)}</td>${METRICS.map(([k])=>`<td class="n">${m[k]!=null?num(m[k]):'—'}</td>`).join('')}<td class="n"><button class="ib" data-act="delM" data-id="${m.id}" aria-label="Изтрий измерването от ${fD(m.date)}">${I('trash',16)}</button></td></tr>`).join('')}</tbody></table></div>`:empty('Няма измервания.')}</section>`;
}
function tMoney(c){
 const ps=S.payments.filter(p=>p.client_id===c.id).sort((a,b)=>b.date.localeCompare(a.date)),ss=salesOf(c.id).reverse();
 return `${salesBlock(c)}<div class="cols sec">
 <section>${hd('Продажби',`<span class="mute">${money(sum(ss,s=>s.price))} общо</span>`)}${ss.length?`<ul class="ledger">${ss.map(s=>{const i=info(s);return `<li><button class="lr" data-act="editSale" data-id="${s.id}"><span class="lr-m"><b>${esc(s.name)}</b><small>${fD(s.start)}${s.end?' – '+fD(s.end):''}${s.sessions!=null&&counts(s)?` · ${i.used} от ${s.sessions}`:s.sessions==null&&counts(s)?` · ${pl(i.used,'посещение','посещения')}`:''}${Number(s.discount)?` · отстъпка ${money(s.discount)}`:''}</small>${i.debt>0?stt('дължи '+money(i.debt),'bad'):''}</span><span class="lr-n"><b style="font-size:24px">${money(s.price)}</b><small>платено ${money(i.paid)}</small></span></button></li>`}).join('')}</ul>`:empty('Няма продажби.')}</section>
 <section>${hd('Плащания',`<span class="mute">${money(sum(ps,p=>p.amount))} общо</span>`)}${ps.length?`<table class="t"><tbody>${ps.map(p=>`<tr><td>${fD(p.date)}<br><small class="dim">${esc(p.method)}</small></td><td>${esc(p.note)}</td><td class="n"><b>${money(p.amount)}</b></td><td class="n"><button class="ib" data-act="delPay" data-id="${p.id}" aria-label="Изтрий плащането">${I('trash',16)}</button></td></tr>`).join('')}</tbody></table>`:empty('Няма плащания.')}</section></div>`;
}

// group same-slot clients into one block, then give overlapping blocks side-by-side columns
function lay(list){
 const g={};for(const a of list)(g[a.time+'|'+a.dur+'|'+a.kind]??=[]).push(a);
 const ev=Object.values(g).map(as=>({as,s:toMin(as[0].time),e:toMin(as[0].time)+as[0].dur})).sort((a,b)=>a.s-b.s||b.e-a.e);
 let cl=[],ends=[],end=-1;
 const close=()=>{for(const x of cl)x.n=ends.length;cl=[];ends=[]};
 for(const x of ev){if(x.s>=end)close();let c=ends.findIndex(t=>t<=x.s);if(c<0)c=ends.length;ends[c]=x.e;x.c=c;cl.push(x);end=Math.max(end,x.e)}
 close();return ev;
}
function grid(days,wk){
 const vis=S.appts.filter(a=>a.status!=='cancel'),all=vis.filter(a=>days.includes(a.date)); // cancelled hours drop out of the schedule
 const h0=Math.max(0,Math.min(7,...all.map(a=>Math.floor(toMin(a.time)/60)))),h1=24; // schedule always runs 07:00 through the 23:00 hour (earlier only if something is booked earlier)
 const now=new Date(),nowM=now.getHours()*60+now.getMinutes(),T=m=>`calc(var(--h)*${(m/60-h0).toFixed(3)})`;
 const nx=S.appts.filter(a=>a.date===TODAY&&a.status==='planned'&&toMin(a.time)+a.dur>nowM).sort(byTime)[0];
 const ev=x=>{const as=x.as,a0=as[0],end=fromMin(x.e),st=as.some(a=>a.status==='planned')?'planned':as.some(a=>a.status==='done')?'done':'cancel',svc=svcById(a0.service_id);
  const nn=as.map(a=>{const c=byId(a.client_id);return `<span class="${a.status==='cancel'?'x':''}">${esc(wk?c?.first:name(c))}</span>`}),nm=wk?nn.join(''):`<span>${nn.join(', ')}</span>`; // week: stacked first names; day: full names in one wrapping line
  const lbl=`${a0.time} до ${end}, ${svc?svc.name:a0.kind}, ${as.map(a=>name(byId(a.client_id))+(a.status==='planned'?'':' ('+ST[a.status].toLowerCase()+')')).join(', ')}`;
  return `<button class="ev ${st}${a0.kind==='Масаж'?' m':a0.kind==='Консултация'?' c':''}${as.includes(nx)?' next':''}" style="top:${T(x.s)};height:calc(var(--h)*${(x.e-x.s)/60} - 2px);left:calc(${x.c/x.n*100}% + 2px);width:calc(${100/x.n}% - 4px)" data-act="ev" data-id="${as.map(a=>a.id).join(',')}" aria-label="${esc(lbl)}" aria-haspopup="menu">${wk?nm+`<small>${a0.time}</small>`:`<b>${a0.time} – ${end}</b>${nm}${a0.kind!=='Тренировка'?`<small>${esc(svc?svc.name:a0.kind)}</small>`:''}`}</button>`};
 return `<div class="cg ${wk?'wk':'dy'}" style="--n:${days.length};--rows:${h1-h0}">
 ${wk?`<div class="cg-head"><span></span>${days.map(d=>`<button class="cg-d${d===TODAY?' td':''}" data-act="calDay" data-x="${d}" aria-label="${fDL(d)}"><small>${WD[pd(d).getDay()]}</small><b>${pd(d).getDate()}</b></button>`).join('')}</div>`:''}
 <div class="cg-body"><div class="cg-hrs">${[...Array(h1-h0)].map((_,i)=>`<span style="top:calc(var(--h)*${i})">${pad(h0+i)}:00</span>`).join('')}</div>${days.map(d=>`<div class="cg-col${d===TODAY?' td':''}" data-act="slot" data-x="${d}" data-h="${h0},${h1}">${lay(all.filter(a=>a.date===d)).map(ev).join('')}${d===TODAY&&nowM>=h0*60&&nowM<=h1*60?`<i class="cg-now" style="top:${T(nowM)}"></i>`:''}</div>`).join('')}</div></div>`;
}
function vCal(){
 const ws=addD(cal.d,-((pd(cal.d).getDay()+6)%7)),days=[...Array(7)].map((_,i)=>addD(ws,i));
 const of=d=>S.appts.filter(a=>a.date===d&&a.status!=='cancel'),dd=pd(cal.d),n=of(cal.d).length,wn=days.reduce((t,d)=>t+of(d).length,0);
 return `<header class="top"><div><h1>График</h1><p class="lead">${cal.m==='day'?`${cap(WDF[dd.getDay()])}, ${dd.getDate()} ${MF[dd.getMonth()]} · <b>${pl(n,'час','часа')}</b>`:`${fD(days[0])} – ${fD(days[6])} · <b>${pl(wn,'час','часа')}</b>`}</p></div><div class="row"><div class="chips">${[['day','Ден'],['week','Седмица']].map(([k,t])=>`<button class="chip ${cal.m===k?'on':''}" data-act="calM" data-x="${k}">${t}</button>`).join('')}</div><button class="btn pri" data-act="newAppt">${I('plus')}Нов час</button></div></header>
 <div class="row" style="justify-content:space-between;margin-bottom:10px"><div class="row" style="gap:2px"><button class="ib" data-act="calNav" data-x="-1" aria-label="Предишна седмица">${I('left')}</button><button class="ib" data-act="calNav" data-x="1" aria-label="Следваща седмица">${I('right')}</button></div><button class="btn sm ghost" data-act="calToday">Днес</button></div>
 ${cal.m==='week'?'':`<div class="strip">${days.map(d=>{const k=of(d).length;return `<button class="${d===cal.d?'on':''} ${d===TODAY?'td':''}" data-act="calDay" data-x="${d}" aria-label="${fDL(d)}, ${pl(k,'час','часа')}"><small>${WD[pd(d).getDay()]}</small><b>${pd(d).getDate()}</b><i class="${k?'':'no'}"></i></button>`}).join('')}</div>`}
 ${grid(cal.m==='week'?days:[cal.d],cal.m==='week')}
 <p class="hint" style="margin-top:14px">Докосни празно място, за да запишеш час. Плъзни час, за да го преместиш (на телефон — задръж, после плъзни). Десен бутон или задържане отваря менюто.</p>`;
}

function vMoney(){
 const psum=f=>sum(S.payments.filter(f),p=>p.amount),m=TODAY.slice(0,7),lm=addM(m+'-01',-1).slice(0,7);
 const tm=psum(p=>p.date.slice(0,7)===m),lmv=psum(p=>p.date.slice(0,7)===lm),mi=+m.slice(5)-1,lmi=+lm.slice(5)-1;
 const first=S.payments.reduce((a,p)=>p.date<a?p.date:a,TODAY).slice(0,7),months=[...Array(6)].map((_,i)=>addM(m+'-01',i-5).slice(0,7)).filter(k=>k>=first),vals=months.map(k=>psum(p=>p.date.slice(0,7)===k)),mx=Math.max(...vals,1);
 const debtors=live().map(c=>[c,clientDebt(c.id)]).filter(([,d])=>d>0),debt=sum(debtors,x=>x[1]);
 const ps=S.payments.slice().sort((a,b)=>b.date.localeCompare(a.date)||(b.created_at||'').localeCompare(a.created_at||'')).slice(0,30);
 return `<header class="top"><div><h1>Финанси</h1><p class="lead">${cap(MF[mi])} досега: <b>${money(tm)}</b>. ${cap(MF[lmi])} завърши с ${money(lmv)}.${debt?` Неплатени: <b>${money(debt)}</b>.`:''}</p></div><div class="row"><button class="btn" data-act="sale">${I('tag')}Продажба</button><button class="btn pri" data-act="pay">${I('plus')}Плащане</button></div></header>
 ${score([[money(psum(p=>p.date===TODAY)),'днес'],[money(tm),MF[mi]+' досега','v'],[money(lmv),MF[lmi]],[money(debt),`неплатени · ${pl(debtors.length,'клиент','клиента')}`,debt?'bad':'']])}
 <div class="grid2"><section class="sec">${hd('По месеци')}<div class="bars">${months.map((k,i)=>`<div class="${k===m?'cur':''}"><span>${MS[+k.slice(5)-1]}</span><em><i style="width:${vals[i]/mx*100}%"></i></em><b>${money(vals[i])}</b></div>`).join('')}</div></section>
 <section class="sec">${hd('Кой дължи',`<span class="dim">${debtors.length||''}</span>`)}${debtors.length?`<ul class="ledger">${debtors.map(([c,d])=>`<li class="lr"><a class="lr-m" href="#c-${c.id}-money"><b>${esc(name(c))}</b><small>${salesOf(c.id).filter(s=>debtOf(s,S.payments)>0).map(s=>esc(s.name)).join(', ')}</small></a><button class="btn sm" data-act="pay" data-id="${c.id}">${money(d)}</button></li>`).join('')}</ul>`:`<p class="okline">${I('check',18)}Всички са платили.</p>`}</section></div>
 <section class="sec">${hd('Последни плащания')}${ps.length?`<table class="t"><thead><tr><th>Дата</th><th>Клиент</th><th class="n">Сума</th></tr></thead><tbody>${ps.map(p=>`<tr><td>${fD(p.date)}</td><td><a href="#c-${p.client_id}-money">${esc(name(byId(p.client_id)))}</a><br><small class="dim">${esc(p.note)} · ${esc(p.method)}</small></td><td class="n"><b>${money(p.amount)}</b></td></tr>`).join('')}</tbody></table>`:empty('Още няма плащания.')}</section>`;
}

/* ---------- settings ---------- */
const STABS=[['services','Услуги'],['coupons','Купони'],['routines','Рутини'],['exercises','Упражнения'],['export','Експорт'],['general','Общи']];
function vSettings(tab){
 const body={services:sServices,coupons:sCoupons,routines:sRoutines,exercises:sExercises,export:sExport,general:sGeneral}[tab]||sServices;
 return `<header class="top"><div><h1>Настройки</h1></div></header><nav class="tabs" aria-label="Настройки">${STABS.map(([k,t])=>`<a href="#settings-${k}" ${k===tab?'aria-current="page"':''}>${t}</a>`).join('')}</nav>${body()}`;
}
function sServices(){
 const L=S.services.slice().sort((a,b)=>a.sort-b.sort||a.name.localeCompare(b.name,'bg'));
 return `<header class="top" style="margin-bottom:8px"><p class="lead" style="margin:0">Каталог за продажба. Промяна на цена тук не пипа вече продадени услуги.</p><button class="btn pri" data-act="newSvc">${I('plus')}Нова услуга</button></header>
 <ul class="ledger">${L.map(s=>`<li><button class="lr" data-act="editSvc" data-id="${s.id}"><span class="lr-m"><b>${esc(s.name)}</b><small>${SK[s.kind]}${counts(s)?` · ${s.sessions==null?'неограничено':pl(s.sessions,'посещение','посещения')}`:''}${s.valid_days?` · ${s.valid_days} дни`:''}</small>${s.active?'':stt('скрита','n')}</span><span class="lr-n"><b style="font-size:26px">${money(s.price)}</b></span></button></li>`).join('')}</ul>`;
}
const cUses=c=>S.sales.filter(s=>s.coupon_id===c.id).length;
function sCoupons(){
 return `<header class="top" style="margin-bottom:8px"><p class="lead" style="margin:0">Кодовете се въвеждат при продажба.</p><button class="btn pri" data-act="newCpn">${I('plus')}Нов купон</button></header>
 ${S.coupons.length?`<ul class="ledger">${S.coupons.slice().sort((a,b)=>a.code.localeCompare(b.code)).map(c=>{const ok=couponCheck(c,{serviceId:c.service_ids?.[0],date:TODAY,uses:cUses(c)});return `<li><button class="lr" data-act="editCpn" data-id="${c.id}"><span class="lr-m"><b>${esc(c.code)}</b><small>${c.type==='percent'?num(c.value)+'%':money(c.value)} отстъпка · ${c.service_ids?.length?c.service_ids.map(id=>esc(svcById(id)?.name||'?')).join(', '):'всички услуги'}${c.valid_to?' · до '+fD(c.valid_to):''}</small>${ok.ok?stt('валиден','ok'):stt(esc(ok.why.replace(/\.$/,'')),'n')}</span><span class="lr-n"><b style="font-size:26px">${cUses(c)}${c.max_uses?'/'+c.max_uses:''}</b><small>ползвания</small></span></button></li>`}).join('')}</ul>`:empty('Още няма купони.')}`;
}
const rtSub=r=>{const x=flat(r.bl);return `${pl(x.length,'упражнение','упражнения')} · ${esc(x.slice(0,3).map(e=>e.n).join(', '))}${x.length>3?'…':''}`};
function sRoutines(){
 const L=S.routines.slice().sort((a,b)=>a.name.localeCompare(b.name,'bg'));
 return `<header class="top" style="margin-bottom:24px"><p class="lead" style="margin:0">Рутината е една тренировка. Започни я направо от тренировката или я сложи като ден в програма.</p><button class="btn pri" data-act="newRt">${I('plus')}Нова рутина</button></header>
 ${L.length?`<ul class="ledger">${L.map(r=>`<li><button class="lr" data-act="editRt" data-id="${r.id}"><span class="lr-m"><b>${esc(r.name)}</b><small>${rtSub(r)}</small></span>${I('right')}</button></li>`).join('')}</ul>`:empty('Още няма рутини. Направи от бутона или запази ден от програма като рутина.')}`;
}
function sExercises(){
 const own=S.exercises.filter(e=>!e.hidden&&!BASE.some(b=>b.n===e.name)).sort((a,b)=>a.name.localeCompare(b.name,'bg')),hid=new Set(S.exercises.filter(e=>e.hidden).map(e=>e.name));
 return `<header class="top" style="margin-bottom:24px"><p class="lead" style="margin:0">Собствените упражнения се появяват при избор на упражнение, в програмите и в историята.</p><button class="btn pri" data-act="newExe">${I('plus')}Ново упражнение</button></header>
 <section>${hd('Твоите',`<span class="dim">${own.length||''}</span>`)}${own.length?`<ul class="ledger">${own.map(e=>`<li><button class="lr" data-act="editExe" data-id="${e.id}"><span class="lr-m"><b>${esc(e.name)}</b><small>${esc(e.grp)}${e.risk?` · рисково за ${[...e.risk].map(r=>RN[r]).join(', ')}`:''}${e.alt?` · иначе ${esc(e.alt)}`:''}</small></span>${I('right')}</button></li>`).join('')}</ul>`:empty('Още няма. Добави от бутона или направо при избор на упражнение.')}</section>
 <section class="sec">${hd('Вградени',`<span class="dim">${hid.size?`${hid.size} скрити`:''}</span>`)}<p class="hint" style="margin:12px 0 4px">Скритите не се предлагат при избор, но остават в историята.</p>${GROUPS.filter(g=>BASE.some(e=>e.g===g)).map(g=>`<details class="wk"><summary><span class="grow"><b>${g}</b><small>${pl(BASE.filter(e=>e.g===g).length,'упражнение','упражнения')}</small></span>${I('right',18)}</summary><ul class="ledger" style="padding-bottom:12px">${BASE.filter(e=>e.g===g).sort((a,b)=>a.n.localeCompare(b.n,'bg')).map(e=>`<li class="lr" style="min-height:48px;padding:8px 0"><span class="lr-m"><b style="font-size:16px;${hid.has(e.n)?'color:var(--dim);text-decoration:line-through':''}">${esc(e.n)}</b></span><button class="btn sm ghost" data-act="hideExe" data-x="${esc(e.n)}">${hid.has(e.n)?'Покажи':'Скрий'}</button></li>`).join('')}</ul></details>`).join('')}</section>`;
}
function dExercise(e){
 const n=!e;e=e||{name:'',grp:'Друго',risk:'',alt:''};
 dlgSet(`${dh(n?'Ново упражнение':'Упражнение',n?'':esc(e.name))}<form id="df" class="db"><div class="fg"><label style="grid-column:1/-1">Име<input name="name" required value="${esc(e.name)}"></label><label>Група${sel('grp',GROUPS.map(g=>[g,g]),e.grp)}</label><label>По-безопасна алтернатива<input name="alt" list="exl" value="${esc(e.alt)}" placeholder="по желание"></label></div><datalist id="exl">${CAT.map(x=>`<option value="${esc(x.n)}">`).join('')}</datalist>
 <fieldset><legend style="font-size:20px">Рисково при ограничение</legend><p class="hint">Ако клиентът има такова ограничение в картона, програмата предлага алтернативата.</p>${Object.entries(RN).map(([k,t])=>`<label class="tog"><input type="checkbox" name="risk" value="${k}" ${e.risk.includes(k)?'checked':''}> ${cap(t)}</label>`).join('')}</fieldset></form>
 <div class="df">${n?'':`<button class="btn danger" data-act="delExe" data-id="${e.id}">${I('trash',16)}Изтрий</button><span class="mute"></span>`}<button class="btn" data-act="close">Отказ</button><button class="btn pri" data-act="saveExe" data-id="${e.id||''}" data-primary>Запази</button></div>`);
}

/* ---------- export ---------- */
const stampD=()=>TODAY;
function download(fname,text,type){const a=document.createElement('a'),u=URL.createObjectURL(new Blob([text],{type}));a.href=u;a.download=fname;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),2000)}
const cname=id=>name(byId(id));
const EXPORTS={
 clients:['Клиенти',()=>S.clients.map(c=>({...c,height:c.card.height,weight:c.card.weight,goal:c.card.goal,exp:c.card.exp,limits:c.card.limits,notes:c.card.notes,debt:clientDebt(c.id),since:c.created_at?.slice(0,10)})),[['first','Име'],['last','Фамилия'],['phone','Телефон'],['email','Имейл'],['sex','Пол'],['age','Възраст'],['height','Ръст'],['weight','Начално тегло'],['goal','Цел'],['exp','Опит'],['limits','Ограничения'],['notes','Бележки'],['debt','Дължи'],['since','Клиент от']]],
 sales:['Продажби',()=>S.sales.map(s=>{const i=info(s);return{...s,client:cname(s.client_id),kindl:SK[s.kind]||s.kind,used:i.used,paid:i.paid,debt:i.debt,coupon:S.coupons.find(c=>c.id===s.coupon_id)?.code||''}}),[['start','Начало'],['end','Край'],['client','Клиент'],['name','Услуга'],['kindl','Вид'],['sessions','Посещения'],['used','Използвани'],['list_price','Каталожна цена'],['coupon','Купон'],['discount','Отстъпка'],['price','Цена'],['paid','Платено'],['debt','Дължи'],['note','Бележка']]],
 payments:['Плащания',()=>S.payments.map(p=>({...p,client:cname(p.client_id)})),[['date','Дата'],['client','Клиент'],['amount','Сума'],['method','Начин'],['note','За']]],
 appts:['Часове',()=>S.appts.slice().sort(byDT).map(a=>({...a,client:cname(a.client_id),svc:svcById(a.service_id)?.name||'',st:ST[a.status]})),[['date','Дата'],['time','Час'],['dur','Минути'],['client','Клиент'],['kind','Вид'],['svc','Услуга'],['st','Статус'],['note','Бележка']]],
 workouts:['Тренировки',()=>S.workouts.slice().sort((a,b)=>a.date.localeCompare(b.date)).flatMap(w=>flat(w.bl).flatMap(e=>e.sets.map((s,i)=>({date:w.date,client:cname(w.client_id),day:w.day_name,n:e.n,g:e.g,set:i+1,kg:s.kg,r:s.r,note:i===0?w.note:''})))),[['date','Дата'],['client','Клиент'],['day','Ден'],['n','Упражнение'],['g','Група'],['set','Серия'],['kg','кг'],['r','Повторения'],['note','Бележка']]],
 measures:['Измервания',()=>S.measures.slice().sort((a,b)=>a.date.localeCompare(b.date)).map(m=>({...m,client:cname(m.client_id)})),[['date','Дата'],['client','Клиент'],...METRICS.map(([k,t,u])=>[k,`${t} (${u})`])]]
};
function sExport(){
 return `<p class="lead" style="margin:0 0 18px">CSV файловете се отварят в Excel и Numbers. Архивното копие съдържа всичко освен самите снимки.</p>
 <ul class="list">${Object.entries(EXPORTS).map(([k,[t,rows]])=>`<li><button class="li" data-act="expCsv" data-x="${k}"><span class="av">${I('down')}</span><span class="grow"><b>${t}</b><small>CSV · ${pl(rows().length,'ред','реда')}</small></span></button></li>`).join('')}
 <li><button class="li" data-act="expAll"><span class="av">${I('copy')}</span><span class="grow"><b>Пълно архивно копие</b><small>JSON · всички таблици</small></span></button></li></ul>
 <p class="hint" style="margin-top:18px">Данни само за един клиент: профил на клиента → Картон → Експорт.</p>`;
}

function sGeneral(){
 const t=localStorage.getItem('theme')||'system';
 return `<section>${hd('Тема')}<div class="chips" style="margin:14px 0 0">${[['system','Като системата'],['light','Светла'],['dark','Тъмна']].map(([k,l])=>`<button class="chip ${t===k?'on':''}" data-act="theme" data-x="${k}">${l}</button>`).join('')}</div></section>
 <section class="sec">${hd('Профил')}<p class="mute" style="margin:14px 0 16px">Влязъл като ${esc(me?.email?.replace(/@ltimov\.eu$/,''))}.</p><div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn" data-act="dPass">Смени паролата</button><button class="btn" data-act="logout">${I('out',18)}Изход</button></div></section>
 <section class="sec">${hd('Двуфакторно влизане',mfa.on?stt('включено','ok'):stt('изключено','n'))}<p class="mute" style="margin:14px 0 16px">${mfa.on?'При вход освен паролата се иска и код от приложението на телефона.':'Освен паролата при вход се иска и код от приложение на телефона (Google Authenticator, Microsoft Authenticator, 1Password и др.).'}</p>${mfa.on?`<button class="btn" data-act="mfaOff">Изключи</button>`:`<button class="btn pri" data-act="mfaOn">Включи</button>`}</section>`;
}
function setTheme(t){
 if(t==='system')localStorage.removeItem('theme');else localStorage.setItem('theme',t);
 const dark=t==='dark'||(t==='system'&&matchMedia('(prefers-color-scheme: dark)').matches);
 document.documentElement.dataset.theme=dark?'dark':'light';
 document.querySelector('meta[name=theme-color]')?.setAttribute('content',getComputedStyle(document.documentElement).getPropertyValue('--bg').trim());
}

/* ---------- routing & render ---------- */
function route(){
 const h=location.hash.slice(1)||'today',m=h.match(/^c-([0-9a-f-]{36})(?:-([a-z]+))?$/),s=h.match(/^settings(?:-([a-z]+))?$/);
 if(m)return{v:'client',id:m[1],tab:m[2]||'overview'};if(s)return{v:'settings',tab:s[1]||'services'};
 return{v:['today','clients','calendar','money'].includes(h)?h:'today'};
}
let lastKey='';
const calm=matchMedia('(prefers-reduced-motion: reduce)');
// entering a screen: rows rise in sequence and the scoreboard counts up; plain re-renders stay still
function enterFx(){
 if(calm.matches)return;const m=$('#main');
 m.classList.remove('enter');void m.offsetWidth;m.classList.add('enter');clearTimeout(enterFx.h);enterFx.h=setTimeout(()=>m.classList.remove('enter'),1100);
 for(const sel of ['.score>div','.ledger>li','.tl','.punch i','.bars>div','.sec'])m.querySelectorAll(sel).forEach((el,i)=>el.style.setProperty('--i',Math.min(i,12)));
 m.querySelectorAll('.score b,.lr-n b').forEach(b=>{
  const t=b.textContent,x=t.match(/^(\d[\d\s\u00a0\u202f]*)(\D*)$/);if(!x)return;
  const n=+x[1].replace(/\D/g,'');if(!n||n>1e6)return;
  const t0=performance.now(),D=Math.min(900,350+n*25);
  const f=now=>{const k=Math.min(1,(now-t0)/D);if(!b.isConnected)return;if(k<1){b.textContent=Math.round(n*(1-Math.pow(1-k,3))).toLocaleString('bg-BG')+x[2];requestAnimationFrame(f)}else b.textContent=t};
  requestAnimationFrame(f)});
}
function render(){
 if(!S){document.body.classList.add('out');$('#main').innerHTML=render.mfa?vCode(render.err||''):vLogin(render.err||'');return}
 document.body.classList.remove('out');
 const r=route(),nav=r.v==='client'?'clients':r.v;
 document.querySelectorAll('#nav a').forEach(a=>{if(a.dataset.v===nav)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
 $('#main').innerHTML=r.v==='client'?vClient(r.id,r.tab):r.v==='clients'?vClients():r.v==='calendar'?vCal():r.v==='money'?vMoney():r.v==='settings'?vSettings(r.tab):vToday();
 const key=r.v+(r.id||'')+(r.tab||'');if(key!==lastKey){window.scrollTo(0,0);lastKey=key;enterFx()}
 drawCharts();signPhotos();renderDock();
}
const NAV=[['today','home','Днес'],['clients','users','Клиенти'],['calendar','cal','График'],['money','wallet','Финанси'],['settings','gear','Настройки']];
NAV.forEach(([v,i,t])=>{$(`#nav a[data-v="${v}"]`).innerHTML=I(i,22)+`<span>${t}</span>`});
$('#nav .fab').innerHTML=I('plus',24)+'<span>Бързо добавяне</span>';

/* ---------- dialogs ---------- */
const dlg=$('#dlg');
const scr={};
function dlgSet(html,cls='',key=cls){const b=dlg.querySelector('.db');if(dlg.open&&b)scr[dlg.dataset.k]=b.scrollTop;else for(const k in scr)delete scr[k];dlg.className=cls;dlg.dataset.k=key;dlg.innerHTML=html;if(!dlg.open)dlg.showModal();const nb=dlg.querySelector('.db');if(nb&&scr[key])nb.scrollTop=scr[key]}
// closes only through its own buttons: a stray tap on the backdrop or Esc must not lose what was typed
dlg.addEventListener('cancel',e=>e.preventDefault());
const form=()=>Object.fromEntries(new FormData($('#df')));
// error bubble at the field, in Bulgarian whatever the browser language; blank-only text counts as empty
function valid(){const f=$('#df');for(const el of f.querySelectorAll('[required]'))el.setCustomValidity(!el.value.trim()?'Попълни това поле.':el.inputMode==='decimal'&&!(pnum(el.value)>0)?'Въведи число над нула.':'');return f.reportValidity()}
const toastEl=$('#toast');
function toast(t,o={}){const el=toastEl;
 // inside an open modal it must live in the dialog's subtree, or the modal makes it inert (no "Отмени")
 const host=dlg.open?dlg:document.body;if(el.parentNode!==host)host.appendChild(el);el.innerHTML=`<span>${esc(t)}</span>${o.undo?'<button data-act="undo">Отмени</button>':''}`;toast.undo=o.undo||null;
 // re-entering the top layer puts it above whatever dialog opened since
 if(el.showPopover){if(el.matches(':popover-open'))el.hidePopover();el.showPopover()}
 requestAnimationFrame(()=>el.classList.add('on'));clearTimeout(toast.h);
 toast.h=setTimeout(()=>{el.classList.remove('on');toast.undo=null;toast.h=setTimeout(()=>el.hidePopover?.(),250)},o.undo?6000:3200)}
let confirmFn=null;
function dConfirm(text,yes,fn){confirmFn=fn;dlgSet(`${dh('Потвърди')}<div class="db"><p>${text}</p></div><div class="df"><button class="btn" data-act="close">Отказ</button><button class="btn pri" data-act="confirmYes" data-primary>${yes}</button></div>`)}
let pickCb=null;
function dPickClient(title,cb){pickCb=cb;const L=live().sort((a,b)=>a.first.localeCompare(b.first,'bg'));dlgSet(`${dh(title)}<div class="db">${L.length?`<ul class="ledger">${L.map(c=>{const i=stat(c).card;return `<li><button class="lr" data-act="pickC" data-id="${c.id}"><span class="lr-m"><b>${esc(name(c))}</b><small>${cardLine(i)}</small>${cardPunch(i,false)}</span>${i&&i.left!=null?`<span class="lr-n"><b>${Math.max(0,i.left)}</b><small>остават</small></span>`:''}</button></li>`}).join('')}</ul>`:empty('Още няма клиенти.')}</div>`)}
function dQuick(){dlgSet(`${dh('Бързо добавяне')}<div class="db"><ul class="list">${[['logPick','dumb','Запиши тренировка','От програмата или напълно нова'],['newAppt','cal','Нов час','Тренировка, масаж или консултация'],['sale','tag','Продажба','Карта, пакет или услуга — с купон или своя цена'],['pay','wallet','Плащане','Получена сума от клиент'],['newClient','users','Нов клиент','Профил и картон']].map(([a,i,t,s])=>`<li><button class="li" data-act="${a}"><span class="av">${I(i)}</span><span class="grow"><b>${t}</b><small>${s}</small></span>${I('right')}</button></li>`).join('')}</ul></div>`)}
const sel=(nm,arr,v,extra='')=>`<select name="${nm}" ${extra}>${arr.map(([val,t])=>`<option value="${esc(val)}" ${String(val)===String(v??'')?'selected':''}>${esc(t)}</option>`).join('')}</select>`;
const cOpts=v=>live().sort((a,b)=>a.first.localeCompare(b.first,'bg')).map(c=>`<option value="${c.id}" ${c.id===v?'selected':''}>${esc(name(c))}</option>`).join('');

function dClient(c){
 const n=!c,k=c?.card||{};
 dlgSet(`${dh(n?'Нов клиент':'Редактирай клиента',n?'Профил и клиентски картон':esc(name(c)))}<form id="df" class="db">
 <fieldset><legend>Лични данни</legend><div class="fg"><label>Име<input name="first" required value="${esc(c?.first)}" autocomplete="off"></label><label>Фамилия<input name="last" value="${esc(c?.last)}" autocomplete="off"></label><label>Телефон<input name="phone" type="tel" value="${esc(c?.phone)}"></label><label>Имейл<input name="email" type="email" value="${esc(c?.email)}"></label><label>Възраст<input name="age" inputmode="numeric" value="${esc(c?.age)}"></label><label>Пол${sel('sex',[['ж','Жена'],['м','Мъж'],['','—']],c?.sex??'')}</label></div></fieldset>
 <fieldset><legend>Клиентски картон</legend><div class="fg"><label>Ръст (см)<input name="height" inputmode="numeric" value="${esc(k.height)}"></label><label>Начално тегло (кг)<input name="weight" inputmode="decimal" value="${esc(k.weight)}"></label><label>Основна цел<input name="goal" list="goals" value="${esc(k.goal)}"></label><label>Тренировъчен опит<input name="exp" list="exps" value="${esc(k.exp)}"></label></div>
 <datalist id="goals">${GOALS.map(g=>`<option value="${g}">`).join('')}</datalist><datalist id="exps">${EXPS.map(g=>`<option value="${g}">`).join('')}</datalist>
 <label>Ограничения, травми и важни бележки<textarea name="limits" rows="2" placeholder="Например: болка в коляното при клек">${esc(k.limits)}</textarea></label>
 <label>Допълнителни бележки от треньора<textarea name="notes" rows="2">${esc(k.notes)}</textarea></label></fieldset>
 ${n?`<fieldset><legend>Начални измервания</legend><div class="fg">${METRICS.slice(1).map(([key,t,u])=>`<label>${t} (${u})<input name="m_${key}" inputmode="decimal"></label>`).join('')}</div><label>Снимки за проследяване<input type="file" name="photos" accept="image/*" multiple></label></fieldset>`:''}
 </form><div class="df">${n?'':`<button class="btn danger" data-act="delClient" data-id="${c.id}">${I('trash',16)}Изтрий</button><span class="mute"></span>`}<button class="btn" data-act="close">Отказ</button><button class="btn pri" data-act="saveClient" data-id="${c?.id||''}" data-primary>${n?'Създай клиента':'Запази'}</button></div>`);
}
const toThumb=f=>new Promise((res,rej)=>{const img=new Image();img.onload=()=>{const k=Math.min(1,1024/Math.max(img.width,img.height)),cv=document.createElement('canvas');cv.width=Math.round(img.width*k);cv.height=Math.round(img.height*k);cv.getContext('2d').drawImage(img,0,0,cv.width,cv.height);URL.revokeObjectURL(img.src);cv.toBlob(b=>b?res(b):rej(),'image/jpeg',.82)};img.onerror=rej;img.src=URL.createObjectURL(f)});
async function addPhotos(c,files){
 let ok=0;
 for(const f of files){try{
  const blob=await toThumb(f),path=`${me.id}/${c.id}/${uid()}.jpg`;
  const{error}=await sb.storage.from('photos').upload(path,blob,{contentType:'image/jpeg'});if(error)throw error;
  if(await db.save('photos',{id:uid(),client_id:c.id,date:TODAY,label:photosOf(c.id).length?'Прогрес':'Начало',path}))ok++;
 }catch(e){console.error(e);toast('Снимката не може да се качи.')}}
 return ok;
}

// sale: service from the catalog → price (editable) → coupon → dates → paid now
let sd=null;
function dSale(cid){
 const c=cid&&byId(cid),svcs=S.services.filter(s=>s.active).sort((a,b)=>a.sort-b.sort),s0=svcs[0];
 if(!s0){toast('Няма активни услуги — добави от Настройки → Услуги.');return}
 if(!live().length){toast('Първо добави клиент.');return}
 sd={coupon:null,key:''};
 const groups=Object.keys(SK).map(k=>[k,svcs.filter(s=>s.kind===k)]).filter(g=>g[1].length);
 dlgSet(`${dh('Продажба',c?esc(name(c)):'')}<form id="df" class="db">
 ${c?`<input type="hidden" name="cid" value="${c.id}">`:`<label>Клиент<select name="cid">${cOpts()}</select></label>`}
 <label>Услуга<select name="svc" data-sd>${groups.map(([k,L])=>`<optgroup label="${SK[k]}">${L.map(s=>`<option value="${s.id}">${esc(s.name)} — ${money(s.price)}</option>`).join('')}</optgroup>`).join('')}</select></label>
 <div class="fg"><label>Код на купон<input name="code" data-sd autocomplete="off" autocapitalize="characters" placeholder="по желание"></label><label>Цена (€)<input name="price" inputmode="decimal" data-sd value="${s0.price}"></label></div>
 <p class="hint" id="sdh">Каталожна цена ${money(s0.price)}. Цената може да се промени ръчно.</p>
 <div class="fg"><label>Посещения<input name="sessions" inputmode="numeric" value="${s0.sessions??''}" placeholder="неограничено"></label><label>Начало<input type="date" name="start" data-sd value="${TODAY}"></label><label>Край<input type="date" name="end" value="${s0.valid_days?addD(TODAY,s0.valid_days-1):''}"></label></div>
 <label class="tog"><input type="checkbox" name="paid" checked> Плащането е получено сега</label>
 <div class="fg"><label>Платена сума (€)<input name="paid_amt" inputmode="decimal" placeholder="цялата цена"></label><label>Начин${sel('method',METHODS.map(m=>[m,m]),METHODS[0])}</label></div>
 <label>Бележка<input name="note"></label></form>
 <div class="df"><button class="btn" data-act="close">Отказ</button><button class="btn pri" data-act="saveSale" data-primary>Продай</button></div>`);
}
function sdUpdate(t){
 const f=$('#df'),svc=svcById(f.svc.value),code=f.code.value.trim().toUpperCase(),h=$('#sdh');
 if(t.name==='svc'){f.sessions.value=svc.sessions??'';}
 if(t.name==='svc'||t.name==='start')f.end.value=svc.valid_days?addD(f.start.value||TODAY,svc.valid_days-1):'';
 if(t.name==='price')return;
 sd.coupon=null;let msg=`Каталожна цена ${money(svc.price)}.`;
 if(code){const cp=S.coupons.find(x=>x.code.toUpperCase()===code);
  if(!cp)msg+=' Няма такъв купон.';
  else{const ok=couponCheck(cp,{serviceId:svc.id,date:TODAY,uses:cUses(cp)});
   if(ok.ok){sd.coupon=cp;msg+=` Купон ${esc(cp.code)}: −${money(discountOf(Number(svc.price),cp))}.`}else msg+=' '+esc(ok.why)}}
 // the price field is the coach's: only a new service or a new coupon result overwrites it
 const key=svc.id+'|'+(sd.coupon?.id||'');if(key!==sd.key){sd.key=key;f.price.value=Number(svc.price)-discountOf(Number(svc.price),sd.coupon)}
 h.innerHTML=msg+' Цената може да се промени ръчно.';h.classList.toggle('bad',!!code&&!sd.coupon);
}
function dEditSale(s){
 const i=info(s),c=byId(s.client_id);
 dlgSet(`${dh(esc(s.name),`${esc(name(c))} · продадена ${fD(s.start)}`)}<form id="df" class="db"><div class="fg"><label style="grid-column:1/-1">Име<input name="name" required value="${esc(s.name)}"></label><label>Цена (€)<input name="price" inputmode="decimal" value="${s.price}"></label><label>Посещения<input name="sessions" inputmode="numeric" value="${s.sessions??''}" placeholder="неограничено"></label><label>Начало<input type="date" name="start" value="${s.start}"></label><label>Край<input type="date" name="end" value="${s.end||''}"></label></div><label>Бележка<input name="note" value="${esc(s.note)}"></label>
 <p class="hint">Каталожна цена ${money(s.list_price)}${Number(s.discount)?`, отстъпка ${money(s.discount)}`:''}. Използвани ${i.used}, платено ${money(i.paid)}.</p></form>
 <div class="df"><button class="btn danger" data-act="delSale" data-id="${s.id}">${I('trash',16)}Изтрий</button><span class="mute"></span><button class="btn" data-act="close">Отказ</button><button class="btn pri" data-act="saveEditSale" data-id="${s.id}" data-primary>Запази</button></div>`);
}
function payFor(cid,v){const ss=salesOf(cid).reverse(),dd=ss.filter(s=>debtOf(s,S.payments)>0);v=v??dd[0]?.id??'';return [...dd,...ss.filter(s=>!dd.includes(s))].map(s=>[s.id,`${s.name} · ${fD(s.start)}${debtOf(s,S.payments)>0?' — дължи '+money(debtOf(s,S.payments)):''}`]).concat([['','Друго (без продажба)']]).map(([val,t])=>`<option value="${val}" ${val===v?'selected':''}>${esc(t)}</option>`).join('')}
function dPay(cid){
 const c=cid&&byId(cid),first=c||live().find(x=>clientDebt(x.id)>0)||live()[0];
 if(!first){toast('Първо добави клиент.');return}
 const s0=salesOf(first.id).reverse().find(s=>debtOf(s,S.payments)>0);
 dlgSet(`${dh('Запиши плащане',c?esc(name(c)):'')}<form id="df" class="db"><div class="fg">${c?`<input type="hidden" name="cid" value="${c.id}">`:`<label style="grid-column:1/-1">Клиент<select name="cid" data-pay>${live().map(x=>`<option value="${x.id}" ${x===first?'selected':''}>${esc(name(x))}${clientDebt(x.id)?' — дължи '+money(clientDebt(x.id)):''}</option>`).join('')}</select></label>`}
 <label style="grid-column:1/-1">За<select name="sale" data-pay>${payFor(first.id)}</select></label>
 <label>Сума (€)<input name="amount" inputmode="decimal" required value="${s0?debtOf(s0,S.payments):''}"></label><label>Дата<input type="date" name="date" value="${TODAY}"></label><label>Начин${sel('method',METHODS.map(m=>[m,m]),METHODS[0])}</label></div><label>Бележка<input name="note"></label></form><div class="df"><button class="btn" data-act="close">Отказ</button><button class="btn pri" data-act="savePay" data-primary>Запиши</button></div>`);
}
function dMeasure(cid){
 const c=byId(cid),l=msOf(cid).pop()||{};
 dlgSet(`${dh('Ново измерване',esc(name(c)))}<form id="df" class="db"><div class="fg"><label>Дата<input type="date" name="date" value="${TODAY}"></label>${METRICS.map(([k,t,u])=>`<label>${t} (${u})<input name="${k}" inputmode="decimal" placeholder="${l[k]!=null?num(l[k]):''}"></label>`).join('')}</div><p class="hint">Сивите стойности са от последното измерване. Празно поле — не е мерено.</p></form><div class="df"><button class="btn" data-act="close">Отказ</button><button class="btn pri" data-act="saveMeasure" data-id="${cid}" data-primary>Запиши</button></div>`);
}
const svcOpts=(kind,v)=>{const ks=APK[kind];if(!ks)return '';const L=S.services.filter(s=>ks.includes(s.kind)&&(s.active||s.id===v));return `<label id="apsvc">Услуга<select name="service_id"><option value="">— без отчитане —</option>${L.map(s=>`<option value="${s.id}" ${s.id===v?'selected':''}>${esc(s.name)} — ${money(s.price)}</option>`).join('')}</select></label>`};
function dAppt(a,def={}){
 if(!live().length){toast('Първо добави клиент.');return}
 const n=!a;a=a||{client_id:def.cid||live()[0].id,date:def.date||cal.d,time:def.time||'10:00',dur:def.dur||60,kind:def.kind||'Тренировка',service_id:def.service_id||null,status:'planned',note:''};
 dlgSet(`${dh(n?'Нов час':'Час',n?'':`${ST[a.status]} · ${fDL(a.date)}`)}<form id="df" class="db"><div class="fg"><div id="cids" style="grid-column:1/-1;display:grid;gap:8px"><label>${n?'Клиенти':'Клиент'}<select name="cid">${cOpts(a.client_id)}</select></label></div>${n?`<button type="button" class="btn ghost sm" data-act="apAddC" style="grid-column:1/-1;justify-self:start">${I('plus',16)}Още един клиент в същия час</button>`:''}<label>Вид<select name="kind" data-apk>${KINDS.map(k=>`<option ${k===a.kind?'selected':''}>${k}</option>`).join('')}</select></label><div id="apsvcw" style="display:contents">${svcOpts(a.kind,a.service_id)}</div><label>Дата<input type="date" name="date" value="${a.date}"></label><label>Час<input type="time" name="time" value="${a.time}" step="300"></label><label>Продължителност<select name="dur">${[30,45,50,60,75,90,120].map(d=>`<option value="${d}" ${d===a.dur?'selected':''}>${d} мин</option>`).join('')}</select></label></div><label>Бележка<input name="note" value="${esc(a.note)}"></label></form>
 <div class="df">${n?'':a.status==='planned'?`<button class="btn danger" data-act="apSet" data-id="${a.id}" data-x="cancel">Отмени часа</button><button class="btn" data-act="apDone" data-id="${a.id}">${a.kind==='Тренировка'?`${I('play',16)}Започни`:`${I('check',17)}Проведен`}</button>`:`<button class="btn" data-act="apSet" data-id="${a.id}" data-x="planned">Върни като планиран</button>`}<button class="btn pri" data-act="saveAppt" data-id="${a.id||''}" data-primary>${n?'Запази':'Запази промените'}</button></div>`);
}
function dSlot(ids){
 const as=ids.map(id=>S.appts.find(a=>a.id===id)),a0=as[0];
 dlgSet(`${dh(`${a0.time} – ${fromMin(toMin(a0.time)+a0.dur)}`,`${a0.kind} · ${fDL(a0.date)} · ${pl(as.length,'клиент','клиента')}`)}<div class="db"><ul class="ledger">${as.map(a=>`<li class="lr"><button class="lr-m" data-act="appt" data-id="${a.id}"><b>${esc(name(byId(a.client_id)))}</b>${stt(ST[a.status],a.status==='done'?'ok':a.status==='cancel'?'bad':'n')}</button>${a.status==='planned'&&a.kind==='Тренировка'?`<button class="btn sm" data-act="logAppt" data-id="${a.id}">${I('play',15)}Започни</button>`:a.status==='planned'?`<button class="btn sm" data-act="apDone" data-id="${a.id}">${I('check',15)}Проведен</button>`:''}</li>`).join('')}</ul><button class="btn ghost sm" data-act="slotAdd" data-id="${a0.id}" style="justify-self:start">${I('plus',16)}Добави клиент към часа</button></div>`);
}
function dTplPick(cid){dlgSet(`${dh('Готова програма','Рисковите упражнения се сменят според картона')}<div class="db"><ul class="list">${allTpl().map(t=>`<li><div class="row" style="flex-wrap:nowrap"><button class="li" data-act="useTpl" data-id="${cid}" data-x="${t.id}"><span class="av">${I('repeat')}</span><span class="grow"><b>${esc(t.name)}</b><small>${t.days.map(d=>esc(d.name)).join(' · ')}</small></span>${I('right')}</button>${t.builtin?'':`<button class="ib" data-act="delTpl" data-id="${t.id}" aria-label="Изтрий ${esc(t.name)}">${I('trash',18)}</button>`}</div></li>`).join('')}</ul></div>`)}
function dService(s){
 const n=!s;s=s||{name:'',kind:'training',price:'',sessions:null,valid_days:30,active:true};
 dlgSet(`${dh(n?'Нова услуга':'Услуга',n?'':esc(s.name))}<form id="df" class="db"><div class="fg"><label style="grid-column:1/-1">Име<input name="name" required value="${esc(s.name)}"></label><label>Вид${sel('kind',Object.entries(SK),s.kind)}</label><label>Цена (€)<input name="price" inputmode="decimal" required value="${s.price}"></label><label>Посещения<input name="sessions" inputmode="numeric" value="${s.sessions??''}" placeholder="неограничено"></label><label>Валидност (дни)<input name="valid_days" inputmode="numeric" value="${s.valid_days??''}" placeholder="без срок"></label></div>
 <label class="tog"><input type="checkbox" name="active" ${s.active?'checked':''}> Предлага се при продажба</label>
 <p class="hint">Тренировките се отчитат по карти от вид „Тренировки“. Масаж с повече от едно посещение е пакет и се отчита при проведен час. „План“ и „Друго“ се продават еднократно.</p></form>
 <div class="df">${n?'':`<button class="btn danger" data-act="delSvc" data-id="${s.id}">${I('trash',16)}Изтрий</button><span class="mute"></span>`}<button class="btn" data-act="close">Отказ</button><button class="btn pri" data-act="saveSvc" data-id="${s.id||''}" data-primary>Запази</button></div>`);
}
function dCoupon(c){
 const n=!c;c=c||{code:'',type:'percent',value:'',valid_from:null,valid_to:null,max_uses:null,service_ids:null,active:true};
 dlgSet(`${dh(n?'Нов купон':'Купон',n?'':esc(c.code))}<form id="df" class="db"><div class="fg"><label>Код<input name="code" required value="${esc(c.code)}" autocapitalize="characters" autocomplete="off"></label><label>Вид${sel('type',[['percent','Процент'],['fixed','Сума (€)']],c.type)}</label><label>Стойност<input name="value" inputmode="decimal" required value="${c.value}"></label><label>Валиден от<input type="date" name="valid_from" value="${c.valid_from||''}"></label><label>Валиден до<input type="date" name="valid_to" value="${c.valid_to||''}"></label><label>Максимум ползвания<input name="max_uses" inputmode="numeric" value="${c.max_uses??''}" placeholder="без ограничение"></label></div>
 <fieldset><legend style="font-size:20px">Важи за</legend><p class="hint">Нищо отметнато — важи за всички услуги.</p>${S.services.slice().sort((a,b)=>a.sort-b.sort).map(s=>`<label class="tog"><input type="checkbox" name="svc" value="${s.id}" ${c.service_ids?.includes(s.id)?'checked':''}> ${esc(s.name)}</label>`).join('')}</fieldset>
 <label class="tog"><input type="checkbox" name="active" ${c.active?'checked':''}> Активен</label>${n?'':`<p class="hint">Използван ${pl(cUses(c),'път','пъти')}.</p>`}</form>
 <div class="df">${n?'':`<button class="btn danger" data-act="delCpn" data-id="${c.id}">${I('trash',16)}Изтрий</button><span class="mute"></span>`}<button class="btn" data-act="close">Отказ</button><button class="btn pri" data-act="saveCpn" data-id="${c.id||''}" data-primary>Запази</button></div>`);
}

/* ---------- live workouts: running from "Започни" until the coach clicks "Приключи" ---------- */
// A live workout is a `workouts` row with status 'live', kept in S.live (never in S.workouts),
// so nothing counts it before it is finished. Several clients can train at once: one live row each.
let cur=null; // id of the live workout shown in the logger
const liveOf=cid=>S.live.find(w=>w.client_id===cid);
const curLive=()=>S.live.find(w=>w.id===cur);
function mkEx(c,e){const s=suggest(c,e);return{n:e.n,g:e.g||EX[e.n]?.g||'Друго',target:e.reps,note:e.note||'',why:s.why,last:s.last,sets:Array.from({length:+e.sets||3},()=>({kg:s.kg,r:s.r}))}}
const mkBl=(c,b)=>{const x={rest:b.rest??90,...(b.iv&&{iv:{...b.iv}}),ex:b.ex.map(e=>mkEx(c,e))};return x.iv?fitSets(x):x};
function fillDay(w){const c=byId(w.client_id),d=c.program?.days.find(d=>d.id===w.day_id);w.day_name=d?d.name:'Свободна тренировка';w.bl=d?d.bl.map(b=>mkBl(c,b)):[]}
async function startLive(cid,o={}){
 const old=liveOf(cid);if(old){cur=old.id;renderLogger();return}
 const c=byId(cid),p=c.program,i=nextIdx(c);
 const w={id:uid(),client_id:cid,sale_id:null,appointment_id:o.apptId||null,date:o.date||TODAY,t:0,day_name:'',day_id:o.free?null:(o.dayId||(i>=0?p.days[i].id:null)),bl:[],note:'',status:'live',started_at:new Date().toISOString(),ended_at:null,rest_end:null};
 fillDay(w);
 const saved=db.save('live',w); // in S.live at once; the logger opens without waiting for the network
 cur=w.id;renderLogger();renderDock();
 if(!await saved){if(cur===w.id){cur=null;if(dlg.open)dlg.close()}renderDock()}
}
// Every edit is written (debounced) so a reload or a closed phone loses nothing. A failed write keeps the
// edits in memory and the next one retries them: unlike db.save there is no rollback and no echo, so
// a reply arriving mid-typing cannot overwrite what was typed since.
// lsP holds the write in flight, so "Приключи" lands after it and a late 'live' write cannot undo the finish.
const lsT={},lsP={};
async function liveSave(w,now){
 clearTimeout(lsT[w.id]);delete lsT[w.id];
 if(!now){lsT[w.id]=setTimeout(()=>liveSave(w,true),500);return true}
 if(!S.live.includes(w))return true;
 const p=lsP[w.id]=(lsP[w.id]||Promise.resolve()).then(()=>sb.from('workouts').upsert(w));
 const{error}=await p;if(lsP[w.id]===p)delete lsP[w.id];
 if(error){console.error(error);toast('Тренировката не се записа — провери връзката. Промените остават тук.');return false}
 keep(w);return true;
}
const since=s=>{const t=Math.max(0,Math.floor((Date.now()-Date.parse(s))/1000)),h=Math.floor(t/3600);return (h?h+':':'')+pad(Math.floor(t/60)%60)+':'+pad(t%60)};
setInterval(()=>{
 document.querySelectorAll('[data-since]').forEach(el=>{el.textContent=since(el.dataset.since)});
 document.querySelectorAll('[data-until]').forEach(el=>{el.textContent=left(el.dataset.until)});
 for(const w of S?.live||[])if(w.rest_end&&!restOn(w))restDone(w);
},1000);
const dockIv=w=>{const R=ivRun(w);if(!R)return '';const st=ivAt(ivPlan(R.b.iv,R.b.ex.length),ivSec(R.b.run));return st.done?'':`<span class="rt ${st.k==='work'?'wk':''}">${R.b.run.p!=null?'Пауза':st.k==='work'?'Работа':st.k==='prep'?'Готов':'Почивка'} <em data-ivleft="${w.id}">${mmss(st.left)}</em></span>`};
function renderDock(){
 const d=$('#dock'),L=S?.live||[];d.hidden=!L.length;
 d.innerHTML=L.map(w=>`<button class="dk" data-act="lgOpen" data-id="${w.id}" aria-label="Продължи тренировката на ${esc(name(byId(w.client_id)))}"><i></i><b>${esc(byId(w.client_id)?.first||'—')}</b>${dockIv(w)||(restOn(w)?`<span class="rt">${I('timer',15)}<em data-until="${w.rest_end}">${left(w.rest_end)}</em></span>`:`<span data-since="${w.started_at}">${since(w.started_at)}</span>`)}</button>`).join('');
}
const trainingPick=(cid,date)=>pickSale(salesOf(cid),useMap(),{kind:'training',date});
// Logger blocks: a single exercise rests after each set, a superset (A1, A2…) after each round.
const RESTS=[0,30,45,60,90,120,150,180,240,300];
const secSel=(v,attr,lab,L=RESTS,f=restTxt)=>`<label class="rs">${lab}<select ${attr}>${(L.includes(v)?L:[...L,v].sort((a,b)=>a-b)).map(r=>`<option value="${r}" ${r===v?'selected':''}>${f(r)}</option>`).join('')}</select></label>`;
const IVW=[10,15,20,30,40,45,60,90,120],IVR=[0,5,10,15,20,30,45,60,90],IVRR=[0,30,45,60,90,120,180],ROUNDS=Array.from({length:20},(_,i)=>i+1);
const IVP={tabata:{work:20,rest:10,rounds:8,rr:0},emom:{work:60,rest:0,rounds:10,rr:0},std:{work:40,rest:20,rounds:4,rr:60}};
const mmss=t=>Math.floor(t/60)+':'+pad(t%60);
// Footer of a block (editors and logger): its rest, or its interval settings; inp opens the data attribute, x prefixes the index.
function blFoot(b,j,bl,inp,a,x,multi,lg){
 const join=joinBtn(bl,j,a+'Link',x+j);
 if(!b.iv)return `<div class="bf">${secSel(b.rest,`${inp}${j}.rest"`,multi?'Почивка след кръга':'Почивка между сериите')}<span class="bfa"><button class="btn ghost sm" data-act="${a}Iv" data-x="${x+j}">${I('timer',16)}Интервали</button>${join}</span></div>`;
 if(b.run)return `<div class="bf"><p class="hint">Интервалите текат — пауза и спиране са в панела горе.</p></div>`;
 const v=b.iv,f=(k,lab,L,fm)=>secSel(v[k],`${inp}${j}.iv.${k}"`,lab,L,fm);
 return `<div class="bf ivb"><div class="ivf">${f('work','Работа',IVW)}${f('rest',multi?'Почивка между упражненията':'Почивка',IVR)}${f('rounds','Кръгове',ROUNDS,String)}${f('rr','Между кръговете',IVRR,r=>r?restTxt(r):'като почивката')}</div>
 <span class="bfa"><button class="btn ghost sm" data-act="${a}IvPre" data-id="tabata" data-x="${x+j}">Табата</button><button class="btn ghost sm" data-act="${a}IvPre" data-id="emom" data-x="${x+j}">EMOM</button><button class="btn ghost sm" data-act="${a}IvOff" data-x="${x+j}">Без интервали</button>${join}</span>
 ${lg?`<button class="btn pri wide" data-act="lgIvGo" data-x="${j}">${I('play',17)}Пусни интервалите · ${mmss(ivAt(ivPlan(v,b.ex.length),0).total)}</button>`:''}</div>`;
}
const blHead=(b,t,lg)=>b.iv?`<b>Интервали · ${ivShort(b.iv)}</b>${lg?`<small class="mute">${b.ex.length>1?'упражненията се сменят по часовник':'работа и почивка по часовник'}</small>`:''}`
 :`<b>Суперсерия ${t}</b>${lg?'<small class="mute">редувай упражненията, почивка след всеки кръг</small>':''}`;
const sst=t=>t?`<i class="sst">${t}</i>`:'';
const joinBtn=(bl,j,act,x)=>j<bl.length-1?`<button class="btn ghost sm" data-act="${act}" data-x="${x}">${I('link',16)}Суперсерия със следващото</button>`:'';
function lgEx(e,i,k,tag,iv){
 const u=parseReps(e.target).unit,x=`${i}.${k}`;
 return `<article class="exc"><div class="ch">${grip(e.n)}<div><h3>${sst(tag&&tag+(k+1))}${esc(e.n)}</h3><small class="mute">${esc(e.g)}${e.target?' · цел '+esc(e.target):''}${e.note?' · '+esc(e.note):''}</small></div>${tag?`<button class="ib" data-act="lgUnl" data-x="${x}" aria-label="Извади ${esc(e.n)} от суперсерията" title="Извади от суперсерията">${I('unlink',18)}</button>`:''}<button class="ib" data-act="lgDel" data-x="${x}" aria-label="Премахни ${esc(e.n)}">${I('trash',18)}</button></div>
  ${e.last?`<p class="hint">Миналия път: ${esc(e.last)}</p>`:''}${e.why?`<p class="sug">${I('spark',16)}${esc(e.why)}</p>`:''}
  <div class="sets"><div class="sh"><span>${iv?'Кръг':'№'}</span><span>кг</span><span>${u}</span><span>Готова</span><span></span></div>${e.sets.map((s,j)=>`<div class="sr ${s.d?'dn':''}"><span>${j+1}</span><input inputmode="decimal" value="${s.kg||''}" placeholder="—" data-lg="${x}.${j}.kg" aria-label="Тежест, серия ${j+1}"><input inputmode="numeric" value="${s.r}" data-lg="${x}.${j}.r" aria-label="${u}, серия ${j+1}"><button class="ib ok" data-act="lgSet" data-x="${x}.${j}" aria-pressed="${!!s.d}" aria-label="${iv?'Кръг':'Серия'} ${j+1} е готов${iv?'':'а'}">${I('check',18)}</button>${iv?'<span></span>':`<button class="ib" data-act="lgDelSet" data-x="${x}.${j}" aria-label="Премахни серия ${j+1}">${I('x',16)}</button>`}</div>`).join('')}</div>
  ${iv?'':`<button class="btn ghost sm" data-act="lgAddSet" data-x="${x}" style="justify-self:start">${I('plus',16)}Серия</button>`}</article>`;
}
function lgBlocks(w){
 const tg=ssTags(w.bl);
 return `<div class="sortl" data-sort="lg">${w.bl.map((b,i)=>{
  const bf=blFoot(b,i,w.bl,'data-lg="','lg','',!!tg[i],true);
  return tg[i]||b.iv?`<section class="ssb ${b.iv?'iv':''}"><div class="ssh">${grip(b.iv?'интервали':'суперсерия '+tg[i])}${blHead(b,tg[i],true)}</div><div class="sortl" data-sort="lg.${i}">${b.ex.map((e,k)=>lgEx(e,i,k,tg[i],!!b.iv)).join('')}</div>${bf}</section>`
   :`<section class="blk">${lgEx(b.ex[0],i,0,'')}${bf}</section>`}).join('')}</div>`;
}
const restOn=w=>w.rest_end&&Date.parse(w.rest_end)>Date.now();
const left=s=>{const t=Math.max(0,Math.ceil((Date.parse(s)-Date.now())/1000));return Math.floor(t/60)+':'+pad(t%60)};
// The end of a rest beeps (audio unlocked by the tap that started it), vibrates where it can and says whose rest it was.
let ac=null;
const armAudio=()=>{try{ac=ac||new AudioContext();ac.resume()}catch{}};
function tone(d,f=880,t=0){if(!ac)return;const o=ac.createOscillator(),g=ac.createGain(),s=ac.currentTime+t;o.frequency.value=f;g.gain.setValueAtTime(.25,s);g.gain.exponentialRampToValueAtTime(.001,s+d);o.connect(g).connect(ac.destination);o.start(s);o.stop(s+d+.02)}
function beep(n=2){for(let k=0;k<n;k++)tone(.18,880,k*.22)}
function restDone(w){
 w.rest_end=null;liveSave(w,true);beep();navigator.vibrate?.([200,100,200]);
 toast(`Почивката на ${esc(byId(w.client_id)?.first||'клиента')} свърши.`);
 document.querySelector(`[data-rw="${w.id}"]`)?.remove();renderDock();
}
function renderLogger(){
 const w=curLive();if(!w){if(dlg.open)dlg.close();return}
 const c=byId(w.client_id),p=c.program,i=nextIdx(c),sid=i>=0?p.days[i].id:null,pk=trainingPick(c.id,w.date),ci=pk&&info(pk.sale);
 const sub=!ci?'Без карта — тренировката се записва само в историята.':ci.left==null?`${esc(ci.s.name)} · посещение ${ci.used+1}`:`Това ще е тренировка ${ci.used+1} от ${ci.s.sessions}${pk.over?' — над пакета':''} · ${esc(ci.s.name)}`;
 dlgSet(`<div class="dh"><div class="dt"><h2>${esc(name(c))}</h2><small class="lv"><i></i>Тече · <span data-since="${w.started_at}">${since(w.started_at)}</span></small></div><button class="btn sm ghost" data-act="lgHide" title="Тренировката продължава — върни се от лентата долу">${I('chev',16)}Скрий</button></div><div class="db">
 ${ivPanel(w)||(restOn(w)?`<div class="rest" data-rw="${w.id}">${I('timer',20)}<span>Почивка<b data-until="${w.rest_end}">${left(w.rest_end)}</b></span><button class="btn sm" data-act="lgRest" data-x="30">+30 сек</button><button class="btn sm sk" data-act="lgRest" data-x="0">Пропусни</button></div>`:'')}
 ${S.live.length>1?`<div class="segs" aria-label="Тренировки, които текат">${S.live.map(x=>`<button class="seg ${x.id===w.id?'on':''}" data-act="lgOpen" data-id="${x.id}">${esc(byId(x.client_id)?.first||'—')}<small data-since="${x.started_at}">${since(x.started_at)}</small></button>`).join('')}</div>`:''}
 <div class="lg-sub">${ci?cardPunch(ci,false,{next:1}):''}<small class="mute">${sub} Отчита се след „Приключи“.</small></div>
 <label style="max-width:220px">Дата<input type="date" value="${w.date}" data-lg="date"></label>
 <div><p class="hint" style="margin-bottom:8px">Ден от програмата или нова тренировка</p><div class="segs">${p?p.days.map(d=>`<button class="seg ${w.day_id===d.id?'on':''}" data-act="lgDay" data-x="${d.id}">${esc(d.name)}${d.id===sid?'<small>предложен</small>':''}</button>`).join(''):''}<button class="seg" data-act="lgRt">От рутина<small style="color:var(--mute)">${S.routines.length?pl(S.routines.length,'рутина','рутини'):'няма още'}</small></button><button class="seg ${!w.day_id?'on':''}" data-act="lgDay" data-x="">Нова тренировка<small style="color:var(--mute)">${!w.day_id&&w.day_name!=='Свободна тренировка'?esc(w.day_name):'празна'}</small></button></div></div>
 ${c.card.limits?`<div class="warnbox">${I('alert',18)}<span>${esc(c.card.limits)}</span></div>`:''}
 ${w.bl.length?lgBlocks(w):empty('Добави упражненията за днешната тренировка.')}
 <button class="btn wide" data-act="lgAdd">${I('plus')}Добави упражнение</button>
 <label>Бележки от треньора<textarea rows="3" data-lg="note" placeholder="Как мина, какво да следим следващия път">${esc(w.note)}</textarea></label></div>
 <div class="df"><button class="btn ghost danger" data-act="lgDiscard">Откажи</button><span class="mute"></span><button class="btn pri" data-act="lgFinish" data-primary>${I('check',18)}Приключи тренировката</button></div>`,'wide full','lg'+w.id);
}
async function finishLive(){
 const w=curLive();if(!w)return;
 const c=byId(w.client_id),bl=finishBl(w.bl);
 if(!bl.length){toast('Добави поне едно упражнение със серия.');return}
 clearTimeout(lsT[w.id]);delete lsT[w.id];await lsP[w.id];
 const pk=trainingPick(c.id,w.date);
 const ap=w.appointment_id?S.appts.find(a=>a.id===w.appointment_id):S.appts.find(a=>a.client_id===c.id&&a.date===w.date&&a.kind==='Тренировка'&&a.status==='planned');
 const done={...w,bl,note:w.note.trim(),status:'done',ended_at:new Date().toISOString(),rest_end:null,t:Date.now(),sale_id:pk?.sale.id||null,appointment_id:ap?.id||null};
 const{error}=await sb.from('workouts').upsert(done);
 if(error){console.error(error);toast('Тренировката не е приключена — провери връзката. Продължава да тече.');return}
 S.live.splice(S.live.indexOf(w),1);S.workouts.push(keep(done));cur=null;
 if(pk)stamp={sale:pk.sale.id,i:info(pk.sale).used-1,t:Date.now()};
 if(ap&&ap.status!=='done'){ap.status='done';if(!await db.save('appts',ap)){dlg.close();render();toast('Тренировката е записана, но часът не е отбелязан като проведен — отбележи го от графика.');return}}
 dlg.close();const i=pk&&info(pk.sale);
 toast(`Приключена и записана в историята.${!i?'':i.left==null?'':i.left>0?` Остават ${pl(i.left,'тренировка','тренировки')}.`:' Картата е изчерпана — време за подновяване.'}`);
 location.hash='#c-'+c.id+'-history';render();
}
function lgDiscardAsk(){
 const w=curLive();if(!w)return;
 dlgSet(`${dh('Да откажа ли тренировката?')}<div class="db"><p>Тренировката на ${esc(name(byId(w.client_id)))} ще се изтрие с всичко записано в нея. Няма да се отчете.</p></div><div class="df"><button class="btn" data-act="lgOpen" data-id="${w.id}">Назад</button><button class="btn pri danger" data-act="lgDiscardYes" data-primary>Откажи тренировката</button></div>`);
}

/* ---------- drag to reorder: a [data-grip] handle in a direct child of a [data-sort] list ---------- */
const grip=n=>`<button class="ib grip" data-grip aria-label="Премести ${esc(n)}: плъзни или със стрелките">${I('grip',18)}</button>`;
function reorder(key,from,to){
 if(from===to)return;
 const[k,a,b]=key.split('.'); // lg | lg.<block> | pe.<day> | pe.<day>.<block> | rt | rt.<block>
 if(k==='lg'){const w=curLive();move(a==null?w.bl:w.bl[+a].ex,from,to);liveSave(w);renderLogger()}
 else if(k==='pe'){const d=pe.prog.days[+a];move(b==null?d.bl:d.bl[+b].ex,from,to);renderPE()}
 else if(k==='rt'){move(a==null?rt.bl:rt.bl[+a].ex,from,to);renderRT()}
}
// The item follows the pointer and the DOM reorders as it passes a neighbour's middle (neighbours slide,
// FLIP); near the scroller's edge it scrolls. On drop the model moves and the list re-renders from it.
let srt=null;
function dragStep(){
 const d=srt;if(!d)return;const{it,sc}=d,doc=sc===document.scrollingElement,r=doc?{top:0,bottom:innerHeight}:sc.getBoundingClientRect();
 if(d.y<r.top+60)sc.scrollTop-=12;else if(d.y>r.bottom-60)sc.scrollTop+=12;
 const want=d.top0+(d.y-d.y0)+(sc.scrollTop-d.s0),mid=want+it.offsetHeight/2;
 const slide=(n,place)=>{const o=n.offsetTop;place();n.style.transition='none';n.style.transform=`translateY(${o-n.offsetTop}px)`;n.offsetWidth;n.style.transition='';n.style.transform=''};
 let n;
 while((n=it.previousElementSibling)&&mid<n.offsetTop+n.offsetHeight/2)slide(n,()=>it.after(n));
 while((n=it.nextElementSibling)&&mid>n.offsetTop+n.offsetHeight/2)slide(n,()=>it.before(n));
 it.style.transform=`translateY(${want-it.offsetTop}px)`;
 d.raf=requestAnimationFrame(dragStep);
}
document.addEventListener('pointerdown',e=>{
 const g=e.target.closest('[data-grip]');if(!g||e.button)return;
 const it=g.closest('[data-sort]>*');if(!it)return;e.preventDefault();
 const box=it.parentNode,sc=box.closest('.db')||document.scrollingElement;
 srt={it,box,sc,y0:e.clientY,y:e.clientY,s0:sc.scrollTop,top0:it.offsetTop,from:[...box.children].indexOf(it)};
 it.classList.add('drag');g.setPointerCapture(e.pointerId);dragStep();
});
document.addEventListener('pointermove',e=>{if(srt)srt.y=e.clientY});
const dragEnd=()=>{const d=srt;if(!d)return;srt=null;cancelAnimationFrame(d.raf);d.it.classList.remove('drag');d.it.style.transform='';reorder(d.box.dataset.sort,d.from,[...d.box.children].indexOf(d.it))};
document.addEventListener('pointerup',dragEnd);document.addEventListener('pointercancel',dragEnd);
document.addEventListener('keydown',e=>{
 const g=e.target.closest?.('[data-grip]');if(!g||(e.key!=='ArrowUp'&&e.key!=='ArrowDown'))return;e.preventDefault();
 const it=g.closest('[data-sort]>*'),key=it.parentNode.dataset.sort,from=[...it.parentNode.children].indexOf(it),to=from+(e.key==='ArrowUp'?-1:1);
 if(to<0||to>=it.parentNode.children.length)return;reorder(key,from,to);document.querySelector(`[data-sort="${key}"]`)?.children[to]?.querySelector('[data-grip]')?.focus();
});

/* ---------- exercise picker ---------- */
let pick=null,pkS={g:'',f:{},open:false}; // group and filters stay between openings
const EQL={Barbell:'Щанга',Dumbbell:'Дъмбел',Machine:'Машина',Cable:'Скрипец',Bodyweight:'Собствено тегло',Kettlebell:'Пудовка','EZ Bar':'EZ лост',Band:'Ластик',Lever:'Лостова машина',Smith:'Смит машина',Sled:'Шейна','Medicine Ball':'Медицинска топка','Exercise Ball':'Гимнастическа топка','Foam Roller':'Ролка',Other:'Друго'};
const FACETS=[
 ['eq','Оборудване',EQL],
 ['m','Мускул',{chest:'Гърди',lats:'Широк гръбен',traps:'Трапец',lower_back:'Долен гръб',front_delts:'Предни делтоиди',side_delts:'Странични делтоиди',rear_delts:'Задни делтоиди',biceps:'Бицепс',triceps:'Трицепс',forearms:'Предмишници',abs:'Коремни',obliques:'Коси коремни',quads:'Квадрицепс',hamstrings:'Задно бедро',glutes:'Седалищни',adductors:'Аддуктори',calves:'Прасци'}],
 ['mech','Тип',{compound:'Комплексно',isolation:'Изолирано'}],
 ['lvl','Ниво',{beginner:'Начинаещ',intermediate:'Напреднал',expert:'Експерт'}],
 ['mv','Движение',{squat:'Клек',hinge:'Наклон от таза',lunge:'Напад','push-h':'Хоризонтално бутане','push-v':'Вертикално бутане','pull-h':'Хоризонтално дърпане','pull-v':'Вертикално дърпане','elbow-flexion':'Сгъване за бицепс','elbow-extension':'Разгъване за трицепс','shoulder-raise':'Повдигане за рамене','knee-flexion':'Сгъване на краката','knee-extension':'Разгъване на краката','hip-abduction':'Отвеждане на бедрото','hip-adduction':'Привеждане на бедрото',ankle:'Прасци / глезен',core:'Корем','isometric-hold':'Изометрично задържане',rotation:'Ротация',carry:'Носене',jump:'Скок','power-throw':'Хвърляне',locomotion:'Придвижване','grip-wrist':'Захват / китка',neck:'Врат',mobility:'Мобилност'}],
 ['force','Сила',{push:'Бутане',pull:'Дърпане',static:'Статично'}],
 ['lat','Страна',{bilateral:'Двустранно',unilateral:'Едностранно',alternating:'Редуващо се'}],
 ['disc','Вид',{strength:'Силово',stretch:'Разтягане',cardio:'Кардио'}],
 ['load','Натоварване',{external:'Външна тежест',bodyweight:'Собствено тегло',band:'Ластик',cardio:'Кардио',none:'Без тежест'}],
 ['imp','Удар',{none:'Без удар',low:'Нисък',high:'Висок'}],
];
const fCount=()=>Object.values(pkS.f).reduce((t,v)=>t+v.length,0);
function openPicker(cb,back,c){pick={cb,back,c,q:'',n:60};delete scr.pk;renderPicker()}
function pickList(){
 const q=pick.q.trim(),rs=pick.c?risks(pick.c.card.limits):[],L=exFilter(CAT,{q,g:pkS.g,f:pkS.f});
 // exact name first, then names that start with the query, then names that contain it, then the rest (English or other name)
 const ql=q.toLowerCase(),rk=e=>{const n=e.n.toLowerCase(),k=(e.aka||'').toLowerCase();return n===ql||k===ql?-1:n.startsWith(ql)||k.startsWith(ql)?0:n.includes(ql)?1:2};if(ql)L.sort((a,b)=>rk(a)-rk(b));
 return `<p class="hint" aria-live="polite">${pl(L.length,'упражнение','упражнения')}</p><ul class="list">${L.slice(0,pick.n).map(e=>{const r=rs.find(r=>e.risk.includes(r));return `<li><button class="li" data-act="pkSel" data-x="${esc(e.n)}"><span class="grow"><b>${esc(e.n)}</b><small>${esc(e.g)}${e.eq?' · '+esc(EQL[e.eq]||e.eq):''}${e.id?' · собствено':''}${e.en?` · <span lang="en">${esc(e.en)}</span>`:''}${r?` · <span style="color:var(--warn)">рисково при ограничение „${RN[r]}“</span>`:''}</small></span>${I('plus')}</button></li>`}).join('')}${q&&!CAT.some(e=>e.n.toLowerCase()===q.toLowerCase())?`<li><button class="li" data-act="pkNew" data-x="${esc(q)}"><span class="grow"><b>Добави „${esc(q)}“</b><small>Ново собствено упражнение — остава в каталога</small></span>${I('plus')}</button></li>`:''}</ul>${L.length>pick.n?`<button class="btn wide" data-act="pkMore">Покажи още ${Math.min(60,L.length-pick.n)}</button>`:''}`;
}
function renderPicker(){const fc=fCount();dlgSet(`<div class="dh"><button class="ib" data-act="pkBack" aria-label="Назад">${I('left')}</button><div class="dt"><h2>Добави упражнение</h2></div></div><div class="db"><div class="search">${I('search',18)}<input id="pkq" type="search" placeholder="Търси на български или английски" value="${esc(pick.q)}" aria-label="Търси упражнение"></div>
 <div class="chips">${['',...GROUPS].map(g=>`<button class="chip ${pkS.g===g?'on':''}" data-act="pkG" data-x="${g}">${g||'Всички'}</button>`).join('')}</div>
 <div class="row"><button class="btn sm ${fc?'':'ghost'}" data-act="pkOpen" aria-expanded="${pkS.open}">${I('filter',16)}Филтри${fc?` · ${fc}`:''}</button>${fc||pkS.g?`<button class="btn sm ghost" data-act="pkClr">Изчисти</button>`:''}</div>
 ${pkS.open?`<div class="facets">${FACETS.map(([k,t,lab])=>`<fieldset><legend>${t}</legend><div class="chips">${Object.entries(lab).map(([v,l])=>`<button class="chip ${pkS.f[k]?.includes(v)?'on':''}" data-act="pkF" data-x="${k}|${esc(v)}" aria-pressed="${!!pkS.f[k]?.includes(v)}">${l}</button>`).join('')}</div></fieldset>`).join('')}</div>`:''}
 <div id="pkl">${pickList()}</div></div>`,'wide full','pk')}

/* ---------- routines ---------- */
let rt=null,rtPick=null;
function openRT(r){rt=r?{...clone(r),isNew:false}:{id:uid(),name:'',bl:[],note:'',isNew:true};renderRT()}
function renderRT(){
 dlgSet(`${dh(rt.isNew?'Нова рутина':'Рутина')}<div class="db">
 <label>Име<input data-rt="name" value="${esc(rt.name)}" placeholder="Например: Горна част А"></label>
 ${blEd(rt.bl,'rt','data-rt="','','rt')}
 <button class="btn wide" data-act="rtAdd">${I('plus')}Добави упражнение</button>
 <label>Бележка<textarea rows="2" data-rt="note" placeholder="По желание">${esc(rt.note)}</textarea></label></div>
 <div class="df">${rt.isNew?'':`<button class="btn danger" data-act="rtDel">${I('trash',16)}Изтрий</button><span class="mute"></span>`}<button class="btn" data-act="close">Отказ</button><button class="btn pri" data-act="rtSave" data-primary>${I('check',18)}Запази</button></div>`,'wide full','rt');
}
function dRtPick(cb,back){
 rtPick={cb,back};const L=S.routines.slice().sort((a,b)=>a.name.localeCompare(b.name,'bg'));
 dlgSet(`<div class="dh"><button class="ib" data-act="rpBack" aria-label="Назад">${I('left')}</button><div class="dt"><h2>Избери рутина</h2></div></div><div class="db">${L.length?`<ul class="list">${L.map(r=>`<li><button class="li" data-act="rpSel" data-id="${r.id}"><span class="grow"><b>${esc(r.name)}</b><small>${rtSub(r)}</small></span>${I('plus')}</button></li>`).join('')}</ul>`:empty('Още няма рутини. Направи от Настройки → Рутини или запази ден от програма.')}</div>`,'wide full','rp');
}

/* ---------- program editor ---------- */
let pe=null;
// one exercise row of the program and routine editors; `inp` opens the data attribute of its inputs
const exRow=(e,inp,x,a,tag,iv)=>`<div class="pe-r"><div class="pe-h">${grip(e.n)}<button class="pe-n" data-act="${a}Swap" data-x="${x}" aria-label="Смени ${esc(e.n)}"><b>${sst(tag)}${esc(e.n)}</b><small>${esc(e.g)}${e.note?' · '+esc(e.note):''}</small></button>${tag?`<button class="ib" data-act="${a}Unl" data-x="${x}" aria-label="Извади ${esc(e.n)} от суперсерията" title="Извади от суперсерията">${I('unlink',16)}</button>`:''}</div><label>${iv?'Кръгове':'Серии'}<input inputmode="numeric" ${inp}sets" value="${e.sets}" ${iv?'readonly tabindex="-1" title="Идва от кръговете на интервалите"':''}></label><label>Повторения<input ${inp}reps" value="${esc(e.reps)}"></label><label>кг<input inputmode="decimal" ${inp}kg" value="${e.kg||''}" placeholder="—"></label><button class="ib" data-act="${a}DelEx" data-x="${x}" aria-label="Премахни ${esc(e.n)}">${I('x',16)}</button></div>`;
// a block list in the program/routine editors: key = drag key, inp opens the input data attribute, x prefixes action indexes
function blEd(bl,key,inp,x,a){
 const tg=ssTags(bl);
 return `<div class="sortl tight" data-sort="${key}">${bl.map((b,j)=>{
  const row=(e,k)=>exRow(e,`${inp}${j}.${k}.`,`${x}${j}.${k}`,a,tg[j]&&tg[j]+(k+1),!!b.iv);
  const bf=blFoot(b,j,bl,inp,a,x,!!tg[j],false);
  return tg[j]||b.iv?`<div class="ssb ${b.iv?'iv':''}"><div class="ssh">${grip(b.iv?'интервали':'суперсерия '+tg[j])}${blHead(b,tg[j],false)}</div><div class="sortl tight" data-sort="${key}.${j}">${b.ex.map(row).join('')}</div>${bf}</div>`
   :`<div class="blk">${row(b.ex[0],0)}${bf}</div>`}).join('')}</div>`;
}
const delEx=(bl,j,k)=>{bl[j].ex.splice(k,1);if(!bl[j].ex.length)bl.splice(j,1)};
const ix=x=>x.split('.').map(Number);
const setExField=(e,f,v)=>{e[f]=f==='reps'?v:f==='sets'?Math.max(1,Math.round(pnum(v))):pnum(v)};
function openPE(o){pe=o;renderPE()}
function renderPE(){
 const P=pe.prog,c=pe.cid&&byId(pe.cid),risky=c?riskyIn(P,c):[];
 dlgSet(`${dh('Програма'+(c?' — '+esc(name(c)):''))}<div class="db">
 ${pe.swaps?.length?`<div class="warnbox">${I('alert',18)}<span><b>Сменено заради ограниченията:</b><br>${pe.swaps.map(esc).join('<br>')}</span></div>`:''}
 ${risky.length?`<div class="warnbox">${I('alert',18)}<span>${risky.map(esc).join('<br>')}</span></div>`:''}
 <div class="fg"><label style="grid-column:1/-1">Име на програмата<input data-pe="name" value="${esc(P.name)}"></label><label class="tog" style="align-self:end"><input type="checkbox" data-pe="repeat" ${P.repeat?'checked':''}> Повтаря се всяка седмица</label></div>
 ${pe.mode==='client'?`<label>Зареди готова програма<select data-pe="tpl"><option value="">— избери —</option>${allTpl().map(t=>`<option value="${t.id}">${esc(t.name)}</option>`).join('')}</select></label>`:''}
 ${P.days.map((d,i)=>`<article class="exc"><div class="ch"><input class="dn" data-pe="d.${i}.name" value="${esc(d.name)}" aria-label="Име на деня"><select data-pe="d.${i}.wd" aria-label="Ден от седмицата" style="width:auto;min-width:150px"><option value="">Без ден</option>${[1,2,3,4,5,6,0].map(w=>`<option value="${w}" ${d.wd===w?'selected':''}>${WDF[w]}</option>`).join('')}</select><button class="ib" data-act="peDelDay" data-x="${i}" aria-label="Изтрий деня">${I('trash',18)}</button></div>
  ${blEd(d.bl,'pe.'+i,`data-pe="d.${i}.`,i+'.','pe')}
  <div class="row"><button class="btn ghost sm" data-act="peAddEx" data-x="${i}">${I('plus',16)}Упражнение</button><button class="btn ghost sm" data-act="peFromRt" data-x="${i}">От рутина</button>${d.bl.length?`<button class="btn ghost sm" data-act="peToRt" data-x="${i}">Запази като рутина</button>`:''}</div></article>`).join('')}
 <button class="btn wide" data-act="peAddDay">${I('plus')}Добави ден</button></div>
 <div class="df">${pe.mode==='client'&&c?.program?`<button class="btn danger" data-act="delProg" data-id="${c.id}">${I('trash',16)}Премахни</button><span class="mute"></span>`:''}<button class="btn" data-act="close">Отказ</button><button class="btn pri" data-act="peSave" data-primary>${I('check',18)}Запази</button></div>`,'wide full','pe');
}
async function savePE(){
 const P=clone(pe.prog);P.days=P.days.filter(d=>d.bl.length);
 if(!P.days.length){toast('Програмата няма упражнения.');return}
 const c=byId(pe.cid);c.program=P;
 if(!await db.save('clients',c))return;
 dlg.close();toast('Програмата е запазена.');
 location.hash='#c-'+c.id+'-program';render();
}
const progToTpl=p=>({id:uid(),name:p.name,repeat:p.repeat,days:clone(p.days).map(d=>({name:d.name,wd:d.wd,bl:tplBl(d.bl)}))});
// a block list without client weights or notes: what templates and routines keep
const tplBl=bl=>bl.map(b=>({rest:b.rest,...(b.iv&&{iv:b.iv}),ex:b.ex.map(e=>({n:e.n,g:e.g,sets:e.sets,reps:e.reps,kg:0}))}));

/* ---------- appointments: done / undo ---------- */
async function markDone(a){
 let sid=null,auto=null;const svc=svcById(a.service_id);
 if(svc){
  // only packs are reused; a single visit or a one-off service is sold again each time
  const pk=pickSale(salesOf(a.client_id).filter(counts),useMap(),{kind:svc.kind,serviceId:svc.id,date:a.date});
  if(pk)sid=pk.sale.id;
  else{auto=newSale(byId(a.client_id),svc,{start:a.date,note:'авт.'});if(!await db.save('sales',auto))return false;sid=auto.id}
 }
 a.status='done';a.sale_id=sid;
 if(await db.save('appts',a))return true;
 if(auto)await db.del('sales',auto.id);
 return false;
}
async function unmarkDone(a,status){
 const s=a.sale_id&&S.sales.find(x=>x.id===a.sale_id);a.status=status;a.sale_id=null;
 if(!await db.save('appts',a))return false;
 // a sale that only existed because of this visit goes away with it, unless someone paid for it
 if(s&&s.note==='авт.'&&!paidOf(s)&&!saleUsage(s,S.workouts,S.appts))await db.del('sales',s.id);
 return true;
}
async function delSaleRows(id){
 if(!await db.del('sales',id))return false;
 for(const k of ['payments','workouts','appts'])S[k].forEach(r=>{if(r.sale_id===id){r.sale_id=null;keep(r)}});
 return true;
}

/* ---------- actions ---------- */
const A={
 close:()=>dlg.close(),
 quick:dQuick,
 undo:()=>{const f=toast.undo;toast.undo=null;toastEl.classList.remove('on');f&&f()},
 confirmYes:()=>{const f=confirmFn;dlg.close();f&&f()},
 pickC:id=>{const f=pickCb;f&&f(id)},
 async login(){
  const f=$('#lf');if(!f.reportValidity())return;const u=f.u.value,p=f.p.value;
  const{data,error}=await sb.auth.signInWithPassword({email:loginEmail(u),password:p});
  if(error){render.err=/invalid/i.test(error.message)?'Грешно име или парола.':'Входът не успя — провери връзката.';render();return}
  render.err='';me=data.user;await enter();
 },
 async mfaLogin(){
  const f=$('#lf');if(!f.reportValidity())return;
  const{data:l}=await sb.auth.mfa.listFactors();const fac=l?.totp?.[0];
  const{error}=fac?await sb.auth.mfa.challengeAndVerify({factorId:fac.id,code:f.code.value.trim()}):{error:{message:'no factor'}};
  if(error){render.err=/invalid|expired/i.test(error.message)?'Грешен или изтекъл код — опитай със следващия.':'Проверката не успя — провери връзката.';render();return}
  render.err='';render.mfa=false;await enter();
 },
 mfaOut:async()=>{await sb.auth.signOut();render.mfa=false;render.err='';S=null;me=null;render()},
 async mfaOn(){
  const{data:l}=await sb.auth.mfa.listFactors();
  for(const f of (l?.all||[]).filter(f=>f.status==='unverified'))await sb.auth.mfa.unenroll({factorId:f.id});
  const{data,error}=await sb.auth.mfa.enroll({factorType:'totp',friendlyName:'Тимов',issuer:'Тимов'});
  if(error){toast('Не успях да започна настройката — опитай пак.');return}
  mfa.pending=data.id;
  dlgSet(`${dh('Двуфакторно влизане')}<form id="df" class="db"><p>1. Сканирай кода с приложението за кодове на телефона.</p><img src="${esc(data.totp.qr_code)}" alt="QR код за приложението" width="200" height="200" style="display:block;margin:8px auto;background:#fff;padding:8px;border-radius:8px"><p class="hint">Не можеш да сканираш? Въведи ръчно ключа: <code style="word-break:break-all;user-select:all">${esc(data.totp.secret)}</code></p><p>2. Въведи 6-цифрения код, който показва приложението.</p><div class="fg"><label>Код<input name="code" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6}" maxlength="6" required></label></div></form><div class="df"><button class="btn" data-act="close">Отказ</button><button class="btn pri" data-act="mfaConfirm" data-primary>Включи</button></div>`);
 },
 async mfaConfirm(){
  const f=$('#df');if(!valid())return;
  const{error}=await sb.auth.mfa.challengeAndVerify({factorId:mfa.pending,code:f.code.value.trim()});
  if(error){f.code.setCustomValidity('Грешен или изтекъл код — въведи следващия.');f.reportValidity();return}
  mfa.on=mfa.pending;mfa.pending=null;dlg.close();toast('Двуфакторното влизане е включено.');render();
 },
 mfaOff:()=>dConfirm('Да изключа ли двуфакторното влизане? След това за вход стига само паролата.','Изключи',async()=>{
  const{error}=await sb.auth.mfa.unenroll({factorId:mfa.on});
  if(error){toast('Не успях да го изключа — опитай пак.');return}
  mfa.on=null;await sb.auth.refreshSession();toast('Двуфакторното влизане е изключено.');render()}),
 retry:()=>start(),
 // no email involved: the current password proves it's him, then auth.updateUser sets the new one
 dPass:()=>dlgSet(`${dh('Смени паролата')}<form id="df" class="db"><div class="fg"><label style="grid-column:1/-1">Сегашна парола<input name="old" type="password" required autocomplete="current-password"></label><label>Нова парола<input name="pw" type="password" required minlength="8" autocomplete="new-password"></label><label>Новата още веднъж<input name="pw2" type="password" required autocomplete="new-password"></label></div></form><div class="df"><button class="btn" data-act="close">Отказ</button><button class="btn pri" data-act="savePass" data-primary>Смени</button></div>`),
 async savePass(){const f=$('#df');if(!valid())return;if(f.pw2.value!==f.pw.value){f.pw2.setCustomValidity('Паролите не съвпадат.');f.reportValidity();return}
  // checked with a bare request: signing in again through the client would swap the 2FA session for a password-only one
  let r;try{r=await fetch(SB_URL+'/auth/v1/token?grant_type=password',{method:'POST',headers:{apikey:SB_KEY,'Content-Type':'application/json'},body:JSON.stringify({email:me.email,password:f.old.value})})}catch{r=null}
  if(!r?.ok){f.old.setCustomValidity(r&&r.status===400?'Сегашната парола е грешна.':'Проверката не успя — провери връзката.');f.reportValidity();return}
  const{error}=await sb.auth.updateUser({password:f.pw.value});
  if(error){toast(/same|different/i.test(error.message)?'Новата парола трябва да е различна от сегашната.':'Паролата не беше сменена — опитай пак.');return}
  dlg.close();toast('Паролата е сменена.')},
 logout:()=>dConfirm('Да изляза ли от профила на това устройство?','Изход',async()=>{await sb.auth.signOut();S=null;me=null;location.hash='';render()}),
 theme:(_,x)=>{setTheme(x);render()},
 logPick:()=>dPickClient('Тренировка за кой клиент?',id=>startLive(id)),
 log:id=>startLive(id),
 logDay:(id,x)=>startLive(id,{dayId:x}),
 logAppt:id=>{const a=S.appts.find(a=>a.id===id);startLive(a.client_id,{apptId:id,date:a.date})},
 lgOpen:id=>{cur=id;renderLogger()},
 lgHide:()=>{cur=null;dlg.close();render()},
 lgDay:(_,x)=>{const w=curLive();w.day_id=x||null;fillDay(w);liveSave(w);renderLogger()},
 lgAdd:()=>{const w=curLive(),c=byId(w.client_id);openPicker(n=>{w.bl.push({rest:90,ex:[mkEx(c,{n,g:EX[n]?.g,sets:3,reps:'8-12',kg:lastTop(c,n)||0})]});liveSave(w)},renderLogger,c)},
 lgDel:(_,x)=>{const w=curLive(),[i,k]=ix(x);delEx(w.bl,i,k);liveSave(w);renderLogger()},
 lgAddSet:(_,x)=>{const w=curLive(),[i,k]=ix(x),e=w.bl[i].ex[k],l=e.sets[e.sets.length-1]||{kg:0,r:10};e.sets.push({kg:l.kg,r:l.r});liveSave(w);renderLogger()},
 lgDelSet:(_,x)=>{const w=curLive(),[i,k,j]=ix(x);w.bl[i].ex[k].sets.splice(j,1);liveSave(w);renderLogger()},
 lgSet:(_,x)=>{const w=curLive(),[i,k,j]=ix(x),b=w.bl[i],s=b.ex[k].sets[j];s.d=!s.d;
  if(s.d&&!b.iv&&b.rest>0&&restDue(b,j)){armAudio();w.rest_end=new Date(Date.now()+b.rest*1000).toISOString()}
  liveSave(w);renderLogger();renderDock()},
 lgRest:(_,x)=>{const w=curLive();w.rest_end=+x?new Date(Math.max(Date.now(),Date.parse(w.rest_end)||0)+x*1000).toISOString():null;liveSave(w);renderLogger();renderDock()},
 lgLink:(_,x)=>{const w=curLive(),b=link(w.bl,+x)[+x];if(b.iv)fitSets(b);liveSave(w);renderLogger()},
 lgUnl:(_,x)=>{const w=curLive(),[i,k]=ix(x);unlink(w.bl,i,k);liveSave(w);renderLogger()},
 lgFinish:finishLive,
 lgDiscard:lgDiscardAsk,
 async lgDiscardYes(){const w=curLive();if(!w)return;clearTimeout(lsT[w.id]);delete lsT[w.id];await lsP[w.id];if(!await db.del('live',w.id))return;cur=null;dlg.close();render();toast('Тренировката е отказана.')},
 pkBack:()=>pick.back(),
 pkG:(_,x)=>{pkS.g=x;pick.n=60;renderPicker()},
 pkOpen:()=>{pkS.open=!pkS.open;renderPicker()},
 pkF:(_,x)=>{const[k,v]=x.split('|'),a=pkS.f[k]||(pkS.f[k]=[]),i=a.indexOf(v);i<0?a.push(v):a.splice(i,1);pick.n=60;renderPicker()},
 pkClr:()=>{pkS.f={};pkS.g='';pick.n=60;renderPicker()},
 pkMore:()=>{pick.n+=60;$('#pkl').innerHTML=pickList()},
 pkSel:(_,x)=>{pick.cb(x);pick.back()},
 async pkNew(_,x){const hidRow=S.exercises.find(e=>e.hidden&&e.name.toLowerCase()===x.toLowerCase());if(hidRow){if(!await db.del('exercises',hidRow.id))return;rebuildCat();pick.cb(hidRow.name);pick.back();return}const row={id:uid(),name:x,grp:pkS.g||'Друго',risk:'',alt:'',hidden:false};if(!await db.save('exercises',row))return;rebuildCat();toast(`„${x}“ е добавено в упражненията.`);pick.cb(x);pick.back()},
 cf:(_,x)=>{cf=x;render()},
 pm:(_,x)=>{pm=x;render()},
 newClient:()=>dClient(),
 editClient:id=>dClient(byId(id)),
 async saveClient(id){
  if(!valid())return;
  const f=form(),files=$('#df [name=photos]')?.files;
  const card={height:pnum(f.height)||'',weight:pnum(f.weight)||'',goal:f.goal.trim(),exp:f.exp.trim(),limits:f.limits.trim(),notes:f.notes.trim()};
  const base={first:f.first.trim(),last:f.last.trim(),phone:f.phone.trim(),email:f.email.trim(),age:Math.round(pnum(f.age))||null,sex:f.sex};
  let c=id&&byId(id);
  if(c){Object.assign(c,base,{card:{...c.card,...card}});if(!await db.save('clients',c))return}
  else{
   c={id:uid(),...base,card,program:null,archived:false};
   if(!await db.save('clients',c))return;
   const m={id:uid(),client_id:c.id,date:TODAY};let any=false;METRICS.forEach(([k])=>{const v=k==='w'?card.weight:pnum(f['m_'+k]);m[k]=v||null;if(v)any=true});if(any&&!await db.save('measures',m))toast('Клиентът е добавен, но началните измервания не се записаха.');
   if(files?.length)await addPhotos(c,files);
  }
  dlg.close();toast(id?'Промените са запазени.':'Клиентът е добавен. Карта можеш да продадеш по всяко време от „Картон“.');
  location.hash='#c-'+c.id+(id?'-card':'');render();
 },
 delClient:id=>dConfirm(`Да изтрия ли <b>${esc(name(byId(id)))}</b> заедно с всички тренировки, часове, продажби, плащания, измервания и снимки? Това не може да се върне.`,'Изтрий завинаги',async()=>{
  const paths=photosOf(id).map(p=>p.path);
  if(!await db.del('clients',id))return;
  if(paths.length)await sb.storage.from('photos').remove(paths);
  for(const k of ['sales','payments','appts','workouts','live','measures','photos'])S[k]=S[k].filter(r=>r.client_id!==id);
  location.hash='#clients';toast('Клиентът е изтрит.');render()}),
 sale:id=>dSale(id),
 async saveSale(){
  if(!valid())return;const f=form(),c=byId(f.cid),svc=svcById(f.svc);
  const s=newSale(c,svc,{start:f.start||TODAY,note:f.note.trim()});
  Object.assign(s,{price:pnum(f.price),sessions:f.sessions.trim()===''?null:Math.max(1,Math.round(pnum(f.sessions))),end:f.end||null,coupon_id:sd.coupon?.id||null,discount:discountOf(Number(svc.price),sd.coupon)});
  if(!await db.save('sales',s))return;
  let payOk=true;if(f.paid){const amt=f.paid_amt.trim()?pnum(f.paid_amt):s.price;if(amt>0)payOk=await db.save('payments',{id:uid(),client_id:c.id,sale_id:s.id,date:TODAY,amount:amt,method:f.method,note:s.name})}
  dlg.close();render();if(!payOk){toast('Продажбата е записана, но плащането не — запиши го отново от „Плащане“.');return}
  const d=debtOf(s,S.payments);toast(`Продадено: ${s.name} за ${money(s.price)}.${d>0?` Дължи ${money(d)}.`:''}`);render();
 },
 editSale:id=>dEditSale(S.sales.find(s=>s.id===id)),
 async saveEditSale(id){if(!valid())return;const s=S.sales.find(x=>x.id===id),f=form();
  Object.assign(s,{name:f.name.trim(),price:pnum(f.price),sessions:f.sessions.trim()===''?null:Math.max(1,Math.round(pnum(f.sessions))),start:f.start||s.start,end:f.end||null,note:f.note.trim()});
  if(!await db.save('sales',s))return;dlg.close();toast('Продажбата е променена.');render()},
 delSale:id=>dConfirm('Да изтрия ли продажбата? Плащанията и посещенията по нея остават, но вече няма да са към карта.','Изтрий',async()=>{if(await delSaleRows(id)){toast('Продажбата е изтрита.');render()}}),
 pay:id=>dPay(id),
 async savePay(){if(!valid())return;const f=form(),c=byId(f.cid),s=f.sale&&S.sales.find(x=>x.id===f.sale);
  if(!await db.save('payments',{id:uid(),client_id:c.id,sale_id:s?.id||null,date:f.date||TODAY,amount:pnum(f.amount),method:f.method,note:(s?s.name:'Друго')+(f.note.trim()?' — '+f.note.trim():'')}))return;
  dlg.close();const d=s?debtOf(s,S.payments):0;toast(s?(d>0?`Записано. Остава да доплати ${money(d)}.`:'Записано. Изплатено.'):'Плащането е записано.');render()},
 delPay:id=>dConfirm('Да изтрия ли плащането?','Изтрий',async()=>{if(await db.del('payments',id))render()}),
 measure:id=>dMeasure(id),
 async saveMeasure(id){const f=form(),m={id:uid(),client_id:id,date:f.date||TODAY};let any=false;METRICS.forEach(([k])=>{const v=pnum(f[k]);m[k]=v||null;if(v)any=true});if(!any){toast('Въведи поне една стойност.');return}
  if(!await db.save('measures',m))return;dlg.close();toast('Измерването е записано.');render()},
 delM:id=>dConfirm('Да изтрия ли измерването?','Изтрий',async()=>{if(await db.del('measures',id))render()}),
 appt:id=>dAppt(S.appts.find(a=>a.id===id)),
 newAppt:id=>{const r=route();dAppt(null,{cid:id||(r.v==='client'?r.id:undefined)})},
 async saveAppt(id){const fd=new FormData($('#df')),f=form(),ids=id?[f.cid]:[...new Set(fd.getAll('cid'))],mine=[];
  if(id){const a=S.appts.find(a=>a.id===id);if(a.status==='done'&&a.client_id!==f.cid){toast('Часът е проведен и отчетен към картата на клиента. Първо го върни като планиран.');return}}
  for(const cid of ids){const a=id?S.appts.find(a=>a.id===id):{id:uid(),status:'planned',sale_id:null};Object.assign(a,{client_id:cid,kind:f.kind,service_id:f.service_id||null,date:f.date,time:f.time,dur:+f.dur,note:f.note.trim()});if(!await db.save('appts',a))return;mine.push(a)}
  // overlaps are allowed (group work): just say who else is there
  const a=mine[0],st=toMin(a.time),also=S.appts.filter(b=>!mine.includes(b)&&b.date===a.date&&b.status!=='cancel'&&toMin(b.time)<st+a.dur&&st<toMin(b.time)+b.dur);
  dlg.close();toast((id?'Часът е променен.':mine.length>1?`Записани ${mine.length} клиента в ${a.time}.`:'Часът е записан.')+(also.length?` По същото време: ${also.map(b=>byId(b.client_id)?.first).join(', ')}.`:''));cal.d=a.date;render()},
 apAddC(){const used=new FormData($('#df')).getAll('cid'),free=live().find(c=>!used.includes(c.id));$('#cids').insertAdjacentHTML('beforeend',`<div class="row" style="flex-wrap:nowrap"><select name="cid" aria-label="Още един клиент">${cOpts(free?.id)}</select><button type="button" class="ib" data-act="apDelC" aria-label="Махни клиента">${I('x',16)}</button></div>`)},
 apDelC:(_,__,b)=>b.parentElement.remove(),
 ev:id=>{const ids=id.split(',');ids.length>1?dSlot(ids):dAppt(S.appts.find(a=>a.id===ids[0]))},
 slot(_,x,b,e){const[h0,h1]=b.dataset.h.split(',').map(Number),r=b.getBoundingClientRect(),m=h0*60+Math.floor((e.clientY-r.top)/r.height*(h1-h0)*2)*30;dAppt(null,{date:x,time:fromMin(Math.min(m,23*60))})},
 slotAdd:id=>{const a=S.appts.find(a=>a.id===id);dAppt(null,{date:a.date,time:a.time,dur:a.dur,kind:a.kind,service_id:a.service_id})},
 async apSet(id,x){const a=S.appts.find(a=>a.id===id);const ok=a.status==='done'?await unmarkDone(a,x):(a.status=x,await db.save('appts',a));if(!ok)return;dlg.close();toast(x==='cancel'?'Часът е отменен и махнат от графика.':'Часът е планиран отново.',x==='cancel'?{undo:()=>A.apSet(id,'planned')}:{});render()},
 async apDone(id){const a=S.appts.find(a=>a.id===id);if(a.kind==='Тренировка'){startLive(a.client_id,{apptId:id,date:a.date});return}
  if(!await markDone(a))return;dlg.close();const s=S.sales.find(x=>x.id===a.sale_id);toast(s?`Отбелязан като проведен · ${s.name}${s.note==='авт.'?` — продажба ${money(s.price)}`:''}.`:'Отбелязан като проведен.');render()},
 async dupAppt(id){const as=id.split(',').map(i=>S.appts.find(a=>a.id===i)),to=addD(as[0].date,7);
  for(const a of as)if(!await db.save('appts',{id:uid(),client_id:a.client_id,date:to,time:a.time,dur:a.dur,kind:a.kind,service_id:a.service_id,status:'planned',note:a.note,sale_id:null}))return;
  cal.d=to;render();toast(`Копирано за ${fDL(to)}, ${as[0].time}.`)},
 delAppt:id=>{const as=id.split(',').map(i=>S.appts.find(a=>a.id===i));dConfirm(as.length>1?`Да изтрия ли всичките ${as.length} часа в ${as[0].time}?`:`Да изтрия ли часа на ${esc(name(byId(as[0].client_id)))} в ${as[0].time}? Записаната тренировка (ако има) остава в историята.`,'Изтрий',async()=>{
  for(const a of as){if(a.status==='done'&&!await unmarkDone(a,'cancel'))return;if(!await db.del('appts',a.id))return}
  toast(as.length>1?'Часовете са изтрити.':'Часът е изтрит.');render()})},
 calM:(_,x)=>{cal.m=x;render()},
 calNav:(_,x)=>{cal.d=addD(cal.d,7*x);render()},
 calToday:()=>{cal.d=TODAY;render()},
 calDay:(_,x)=>{cal.d=x;cal.m='day';render()},
 tplPick:id=>dTplPick(id),
 useTpl(id,x){const c=byId(id),r=applyClient(tplProg(allTpl().find(t=>t.id===x)),c);openPE({mode:'client',cid:id,prog:r.prog,swaps:r.swaps})},
 delTpl:id=>{const t=S.templates.find(t=>t.id===id);dConfirm(`Да изтрия ли готовата програма „${esc(t.name)}“?`,'Изтрий',async()=>{if(await db.del('templates',id))toast('Изтрита.')})},
 delProg:id=>{const c=byId(id),old=c.program;dConfirm(`Да премахна ли програмата „${esc(old.name)}“ на ${esc(name(c))}? Записаните тренировки остават в историята.`,'Премахни',async()=>{
  c.program=null;if(!await db.save('clients',c))return;render();
  toast('Програмата е премахната.',{undo:async()=>{c.program=old;if(await db.save('clients',c))render()}})})},
 editProg:id=>openPE({mode:'client',cid:id,prog:clone(byId(id).program)}),
 newProg:id=>openPE({mode:'client',cid:id,prog:{name:'Нова програма',repeat:true,days:[{id:uid(),name:'Ден 1',wd:null,bl:[]}]}}),
 async saveTpl(id){if(await db.save('templates',progToTpl(byId(id).program)))toast('Добавена в готовите програми.')},
 peAddDay:()=>{pe.prog.days.push({id:uid(),name:'Ден '+(pe.prog.days.length+1),wd:null,bl:[]});renderPE()},
 peDelDay:(_,x)=>{pe.prog.days.splice(+x,1);renderPE()},
 peAddEx:(_,x)=>openPicker(n=>{const c=pe.cid&&byId(pe.cid);pe.prog.days[+x].bl.push({rest:90,ex:[{n,g:EX[n]?.g||'Друго',sets:3,reps:'8-12',kg:c?lastTop(c,n)||0:0}]})},renderPE,pe.cid&&byId(pe.cid)),
 peDelEx:(_,x)=>{const[i,j,k]=ix(x);delEx(pe.prog.days[i].bl,j,k);renderPE()},
 peSwap:(_,x)=>{const[i,j,k]=ix(x);openPicker(n=>{const e=pe.prog.days[i].bl[j].ex[k];Object.assign(e,{n,g:EX[n]?.g||e.g,note:''})},renderPE,pe.cid&&byId(pe.cid))},
 peLink:(_,x)=>{const[i,j]=ix(x),b=link(pe.prog.days[i].bl,j)[j];if(b.iv)tplRounds(b);renderPE()},
 peUnl:(_,x)=>{const[i,j,k]=ix(x);unlink(pe.prog.days[i].bl,j,k);renderPE()},
 peSave:savePE,
 peFromRt:(_,x)=>dRtPick(r=>{const d=pe.prog.days[+x],c=pe.cid&&byId(pe.cid);if(!d.bl.length&&/^Ден \d+$/.test(d.name))d.name=r.name;d.bl.push(...clone(r.bl).map(b=>({...b,ex:b.ex.map(e=>({...e,kg:c&&lastTop(c,e.n)||e.kg||0}))})))},renderPE),
 async peToRt(_,x){const d=pe.prog.days[+x];if(await db.save('routines',{id:uid(),name:d.name,bl:d.bl.map(b=>({rest:b.rest,...(b.iv&&{iv:b.iv}),ex:b.ex.map(e=>({n:e.n,g:e.g,sets:e.sets,reps:e.reps,kg:0,note:e.note||''}))})),note:''}))toast(`„${d.name}“ е добавена в рутините.`)},
 newRt:()=>openRT(),
 editRt:id=>openRT(S.routines.find(r=>r.id===id)),
 rtAdd:()=>openPicker(n=>{rt.bl.push({rest:90,ex:[{n,g:EX[n]?.g||'Друго',sets:3,reps:'8-12',kg:0}]})},renderRT),
 rtSwap:(_,x)=>{const[j,k]=ix(x);openPicker(n=>{Object.assign(rt.bl[j].ex[k],{n,g:EX[n]?.g||'Друго'})},renderRT)},
 rtDelEx:(_,x)=>{const[j,k]=ix(x);delEx(rt.bl,j,k);renderRT()},
 rtLink:(_,x)=>{const b=link(rt.bl,+x)[+x];if(b.iv)tplRounds(b);renderRT()},
 rtUnl:(_,x)=>{const[j,k]=ix(x);unlink(rt.bl,j,k);renderRT()},
 async rtSave(){
  const{isNew,...row}=rt;row.name=row.name.trim();
  if(!row.name){toast('Дай име на рутината.');return}
  if(!row.bl.length){toast('Рутината няма упражнения.');return}
  const old=S.routines.find(r=>r.id===row.id);
  if(!await db.save('routines',old?Object.assign(old,row):row))return;
  dlg.close();toast('Рутината е запазена.');render()},
 rtDel:()=>{const{id,name:n}=rt;dConfirm(`Да изтрия ли рутината „${esc(n)}“? Програмите и историята не се променят.`,'Изтрий',async()=>{if(await db.del('routines',id)){toast('Рутината е изтрита.');render()}})},
 rpBack:()=>rtPick.back(),
 rpSel:id=>{rtPick.cb(S.routines.find(r=>r.id===id));rtPick.back()},
 lgRt:()=>{const w=curLive(),c=byId(w.client_id);dRtPick(r=>{const bl=r.bl.map(b=>mkBl(c,{...b,ex:b.ex.map(e=>({...e,kg:lastTop(c,e.n)||e.kg||0}))}));if(w.bl.length)w.bl.push(...bl);else{w.day_id=null;w.day_name=r.name;w.bl=bl}liveSave(w)},renderLogger)},
 delW:id=>dConfirm('Да изтрия ли тренировката? Посещението се връща в картата.','Изтрий',async()=>{if(await db.del('workouts',id))render()}),
 delPhoto:id=>dConfirm('Да изтрия ли снимката?','Изтрий',async()=>{const p=S.photos.find(p=>p.id===id);if(!await db.del('photos',id))return;await sb.storage.from('photos').remove([p.path]);render()}),
 newSvc:()=>dService(),
 editSvc:id=>dService(svcById(id)),
 async saveSvc(id){if(!valid())return;const f=form(),s=id?svcById(id):{id:uid(),sort:Math.max(0,...S.services.map(s=>s.sort))+1};
  Object.assign(s,{name:f.name.trim(),kind:f.kind,price:pnum(f.price),sessions:f.sessions.trim()===''?null:Math.max(1,Math.round(pnum(f.sessions))),valid_days:f.valid_days.trim()===''?null:Math.max(1,Math.round(pnum(f.valid_days))),active:!!f.active});
  if(!await db.save('services',s))return;dlg.close();toast('Услугата е запазена.');render()},
 delSvc:id=>dConfirm('Да изтрия ли услугата от каталога? Вече продадените остават непроменени.','Изтрий',async()=>{if(!await db.del('services',id))return;
  for(const k of ['sales','appts'])S[k].forEach(r=>{if(r.service_id===id){r.service_id=null;keep(r)}});
  for(const c of S.coupons)if(c.service_ids?.includes(id)){c.service_ids=c.service_ids.filter(x=>x!==id);if(!c.service_ids.length)c.service_ids=null;await db.save('coupons',c)}
  toast('Услугата е изтрита.');render()}),
 newExe:()=>dExercise(),
 editExe:id=>dExercise(S.exercises.find(e=>e.id===id)),
 async saveExe(id){if(!valid())return;const fd=new FormData($('#df')),f=form(),nm=f.name.trim();
  if(BASE.some(b=>b.n.toLowerCase()===nm.toLowerCase())||S.exercises.some(e=>e.id!==id&&e.name.toLowerCase()===nm.toLowerCase())){toast('Вече има упражнение с това име.');return}
  const e=id?S.exercises.find(e=>e.id===id):{id:uid(),hidden:false};Object.assign(e,{name:nm,grp:f.grp,risk:fd.getAll('risk').join(''),alt:f.alt.trim()});
  if(!await db.save('exercises',e))return;rebuildCat();dlg.close();toast('Упражнението е запазено.');render()},
 delExe:id=>dConfirm('Да изтрия ли упражнението? Минали тренировки и програми с него остават непроменени.','Изтрий',async()=>{if(await db.del('exercises',id)){rebuildCat();render()}}),
 async hideExe(_,x){const e=S.exercises.find(e=>e.name===x);
  if(e){if(!await db.del('exercises',e.id))return}else if(!await db.save('exercises',{id:uid(),name:x,grp:BASE.find(b=>b.n===x).g,risk:'',alt:'',hidden:true}))return;
  // re-render keeps the groups the coach had open, so hiding several in a row stays in place
  const open=[...document.querySelectorAll('details.wk[open] summary b')].map(b=>b.textContent);
  rebuildCat();render();document.querySelectorAll('details.wk').forEach(d=>{if(open.includes(d.querySelector('summary b').textContent))d.open=true})},
 expCsv:(_,k)=>{const[t,rows,cols]=EXPORTS[k];download(`ltimov-${k}-${stampD()}.csv`,toCSV(rows(),cols),'text/csv;charset=utf-8')},
 expAll:()=>{const o={exported:new Date().toISOString()};for(const k in TB)o[TB[k]]=S[k];download(`ltimov-backup-${stampD()}.json`,JSON.stringify(o,null,1),'application/json')},
 expClient:id=>{const c=byId(id),o={exported:new Date().toISOString(),client:c};for(const k of ['sales','payments','appts','workouts','measures','photos'])o[TB[k]]=S[k].filter(r=>r.client_id===id);
  download(`ltimov-${(c.first+'-'+c.last).replace(/\s+/g,'-')}-${stampD()}.json`,JSON.stringify(o,null,1),'application/json')},
 newCpn:()=>dCoupon(),
 editCpn:id=>dCoupon(S.coupons.find(c=>c.id===id)),
 async saveCpn(id){if(!valid())return;const fd=new FormData($('#df')),f=form(),code=f.code.trim().toUpperCase();
  if(S.coupons.some(c=>c.id!==id&&c.code.toUpperCase()===code)){toast('Вече има купон с този код.');return}
  if(f.type==='percent'&&pnum(f.value)>100){toast('Процентът не може да е над 100.');return}
  const c=id?S.coupons.find(c=>c.id===id):{id:uid()},svc=fd.getAll('svc');
  Object.assign(c,{code,type:f.type,value:pnum(f.value),valid_from:f.valid_from||null,valid_to:f.valid_to||null,max_uses:f.max_uses.trim()===''?null:Math.max(1,Math.round(pnum(f.max_uses))),service_ids:svc.length?svc:null,active:!!f.active});
  if(!await db.save('coupons',c))return;dlg.close();toast('Купонът е запазен.');render()},
 delCpn:id=>dConfirm('Да изтрия ли купона? Продажбите с него запазват отстъпката си.','Изтрий',async()=>{if(await db.del('coupons',id)){S.sales.forEach(s=>{if(s.coupon_id===id){s.coupon_id=null;keep(s)}});render()}})
};

/* ---------- intervals ---------- */
// The block an editor/logger action points at; after a change the sets follow the rounds and the view redraws.
const blAt=(a,x)=>{const n=ix(x);return a==='lg'?curLive().bl[n[0]]:a==='pe'?pe.prog.days[n[0]].bl[n[1]]:rt.bl[n[0]]};
const tplRounds=b=>b.ex.forEach(e=>{e.sets=b.iv.rounds});
function blDone(a,b){
 if(b.iv)a==='lg'?fitSets(b):tplRounds(b);
 if(a==='lg'){liveSave(curLive());renderLogger();renderDock()}else if(a==='pe')renderPE();else renderRT();
}
for(const a of ['lg','pe','rt'])Object.assign(A,{
 [a+'Iv']:(_,x)=>{const b=blAt(a,x);b.iv={...IVP.std};blDone(a,b)},
 [a+'IvPre']:(p,x)=>{const b=blAt(a,x);b.iv={...IVP[p]};blDone(a,b)},
 [a+'IvOff']:(_,x)=>{const b=blAt(a,x);delete b.iv;delete b.run;blDone(a,b)},
});
// The clock is the block's run = {t0, p}: started at t0, or paused p ms in. The phase is computed from it,
// so it survives a reload and runs for several clients at once. One interval per workout at a time.
const ivRun=w=>{const i=w.bl.findIndex(b=>b.run);return i<0?null:{i,b:w.bl[i]}};
const ivSec=r=>(r.p??(Date.now()-r.t0))/1000;
const IVK={prep:'Подготовка',work:'Работа',rest:'Почивка',rr:'Почивка между кръговете'};
function ivPanel(w){
 const R=ivRun(w);if(!R)return '';
 const{i,b}=R,P=ivPlan(b.iv,b.ex.length),sec=ivSec(b.run),st=ivAt(P,sec);if(st.done)return '';
 const nx=P.slice(st.i+(st.k==='work'?1:0)).find(x=>x.k==='work'),paused=b.run.p!=null;
 const what=st.k==='work'?esc(b.ex[st.s].n):nx?`Следва: ${esc(b.ex[nx.s].n)}`:'Последна почивка';
 return `<div class="ivp ${st.k}${paused?' paused':''}" data-ivp="${w.id}">
  <div class="ivt"><span>${paused?'Пауза · ':''}${IVK[st.k]}</span><span>Кръг ${st.r+1} от ${b.iv.rounds}</span></div>
  <b data-ivleft="${w.id}">${mmss(st.left)}</b>
  <p>${what}</p>
  <div class="ivbar" aria-hidden="true"><i data-ivbar="${w.id}" style="transform:scaleX(${sec/st.total})"></i></div>
  <div class="ivc"><button class="btn sm" data-act="lgIvP" data-x="${i}">${I(paused?'play':'pause',16)}${paused?'Продължи':'Пауза'}</button><button class="btn sm" data-act="lgIvStop" data-x="${i}">Спри</button></div></div>`;
}
function ivRefresh(w,ended){
 const el=document.querySelector(`[data-ivp="${w.id}"]`);
 if(ended&&dlg.open&&cur===w.id)renderLogger();else if(el)el.outerHTML=ivPanel(w);
 renderDock();
}
// 4× a second: seconds left, the bar, 3-2-1 beeps, a tone and a buzz on each new phase; a finished work
// phase marks its round's set done. Phases passed while the page was closed are marked without sound.
const ivSeen={};
function ivTick(){
 for(const w of S?.live||[]){
  const R=ivRun(w);if(!R){delete ivSeen[w.id];continue}
  const{i,b}=R,P=ivPlan(b.iv,b.ex.length),sec=ivSec(b.run),st=ivAt(P,sec),seen=ivSeen[w.id];
  ivSeen[w.id]={i:st.i,left:st.left};
  let marked=false;
  for(const x of P.slice(0,st.i))if(x.k==='work'){const s=b.ex[x.s]?.sets[x.r];if(s&&!s.d){s.d=true;marked=true;document.querySelector(`[data-act=lgSet][data-x="${i}.${x.s}.${x.r}"]`)?.setAttribute('aria-pressed','true')}}
  if(st.done){
   delete b.run;delete ivSeen[w.id];liveSave(w,true);
   if(seen){beep(3);navigator.vibrate?.([300,100,300,100,300])}
   toast(`Интервалите на ${esc(byId(w.client_id)?.first||'клиента')} приключиха.`);ivRefresh(w,true);continue;
  }
  if(marked)liveSave(w,true);
  if(seen&&seen.i!==st.i){if(st.k==='work'){tone(.45,990);navigator.vibrate?.(400)}else{beep(2);navigator.vibrate?.([150,80,150])}ivRefresh(w)}
  else if(seen&&b.run.p==null&&st.left<=3&&st.left!==seen.left&&P[st.i].d>3)tone(.08,660);
  const t=mmss(st.left);document.querySelectorAll(`[data-ivleft="${w.id}"]`).forEach(el=>{if(el.textContent!==t)el.textContent=t});
  document.querySelector(`[data-ivbar="${w.id}"]`)?.style.setProperty('transform',`scaleX(${sec/st.total})`);
 }
 wake();
}
setInterval(ivTick,250);document.addEventListener('visibilitychange',wake);
// The screen stays on while an interval runs (where the browser lets it).
let wl=null,wlp=false;
async function wake(){
 const on=(S?.live||[]).some(w=>w.bl.some(b=>b.run&&b.run.p==null));
 if(on&&!wl&&!wlp&&document.visibilityState==='visible'&&navigator.wakeLock){wlp=true;try{wl=await navigator.wakeLock.request('screen');wl.addEventListener('release',()=>{wl=null})}catch{}wlp=false}
 else if(!on&&wl){const l=wl;wl=null;l.release()}
}
Object.assign(A,{
 lgIvGo:(_,x)=>{const w=curLive();if(ivRun(w))return;armAudio();w.bl[+x].run={t0:Date.now(),p:null};w.rest_end=null;delete ivSeen[w.id];liveSave(w,true);renderLogger();renderDock()},
 lgIvP:(_,x)=>{const w=curLive(),r=w.bl[+x].run;if(!r)return;armAudio();if(r.p==null)r.p=Date.now()-r.t0;else{r.t0=Date.now()-r.p;r.p=null}liveSave(w,true);ivRefresh(w)},
 lgIvStop:(_,x)=>{const w=curLive();delete w.bl[+x].run;delete ivSeen[w.id];liveSave(w,true);renderLogger();renderDock()},
});

/* ---------- events ---------- */
const run=(f,...a)=>Promise.resolve().then(()=>f(...a)).catch(err=>{console.error(err);toast('Нещо се обърка: '+(err?.message||err))});
document.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(!b)return;if(Date.now()<noClickUntil&&b.closest('.cg')){e.preventDefault();return}e.preventDefault();const f=A[b.dataset.act];if(f)run(f,b.dataset.id,b.dataset.x,b,e)});
document.addEventListener('submit',e=>{e.preventDefault();if(e.target.id==='lf'){run(render.mfa?A.mfaLogin:A.login);return}e.target.closest('dialog')?.querySelector('[data-primary]')?.click()});
document.addEventListener('input',e=>{
 const t=e.target;
 if(t.id==='cq'){cq=t.value;const r=route();$('#clist').innerHTML=clientList(r.id);return}
 if(t.id==='pkq'){pick.q=t.value;pick.n=60;$('#pkl').innerHTML=pickList();return}
 if(t.dataset.sd!=null){sdUpdate(t);return}
 if(t.dataset.lg){const w=curLive(),k=t.dataset.lg;if(!w)return;if(k==='date'){w.date=t.value||TODAY;renderLogger()}else if(k==='note')w.note=t.value;else{const[i,a,j,f]=k.split('.');if(a==='rest')w.bl[+i].rest=+t.value;else if(a==='iv'){const b=w.bl[+i];b.iv[j]=+t.value;fitSets(b);liveSave(w);renderLogger();return}else w.bl[+i].ex[+a].sets[+j][f]=t.value}liveSave(w);return}
 if(t.dataset.pe){const k=t.dataset.pe.split('.'),P=pe.prog;
  if(k[0]==='name')P.name=t.value;else if(k[0]==='repeat')P.repeat=t.checked;else if(k[0]==='tpl'){}
  else if(k.length===3){const d=P.days[+k[1]];if(k[2]==='wd')d.wd=t.value===''?null:+t.value;else d.name=t.value}
  else if(k[3]==='rest')P.days[+k[1]].bl[+k[2]].rest=+t.value;
  else if(k[3]==='iv'){const b=P.days[+k[1]].bl[+k[2]];b.iv[k[4]]=+t.value;tplRounds(b);renderPE()}
  else setExField(P.days[+k[1]].bl[+k[2]].ex[+k[3]],k[4],t.value)}
 if(t.dataset.rt){const k=t.dataset.rt.split('.');if(k[0]==='name'||k[0]==='note')rt[k[0]]=t.value;else if(k[1]==='rest')rt.bl[+k[0]].rest=+t.value;else if(k[1]==='iv'){const b=rt.bl[+k[0]];b.iv[k[2]]=+t.value;tplRounds(b);renderRT()}else setExField(rt.bl[+k[0]].ex[+k[1]],k[2],t.value)}
});
document.addEventListener('change',e=>run(async()=>{
 const t=e.target;
 if(t.dataset.sel==='px'){px=t.value;render();return}
 if(t.dataset.pe==='tpl'&&t.value){const c=byId(pe.cid),r=applyClient(tplProg(allTpl().find(x=>x.id===t.value)),c);pe.prog=r.prog;pe.swaps=r.swaps;renderPE();return}
 if(t.dataset.photo){const c=byId(t.dataset.photo),n=await addPhotos(c,t.files);if(n)toast(n===1?'Снимката е добавена.':`Добавени ${n} снимки.`);render();return}
 if(t.dataset.apk!=null){$('#apsvcw').innerHTML=svcOpts(t.value,null);return}
 if(t.dataset.pay!=null){const f=$('#df');if(t.name==='cid')f.sale.innerHTML=payFor(t.value);const s=S.sales.find(x=>x.id===f.sale.value);f.amount.value=s?debtOf(s,S.payments)||'':'';return}
}));
// screens cross-fade where the browser supports view transitions
addEventListener('hashchange',()=>{if(!S)return;if(document.startViewTransition&&!calm.matches)document.startViewTransition(()=>render());else render()});
wide.addEventListener('change',()=>S&&render());
let rz;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(drawCharts,120)});
document.addEventListener('visibilitychange',()=>{if(document.visibilityState!=='visible'||!S||dlg.open)return;TODAY=iso(new Date());run(async()=>{await loadAll();render()})});

/* ---------- calendar: drag to move, context menu ---------- */
// mouse: press and move. touch/pen: hold 400 ms, then move (a plain swipe scrolls). Hold without moving, or right click: menu.
let drag=null,noClickUntil=0;
const evAppts=el=>el.dataset.id.split(',').map(id=>S.appts.find(a=>a.id===id)).filter(Boolean);
document.addEventListener('pointerdown',e=>{
 const el=e.target.closest('.ev');closeCtx(e);if(!el||e.button!==0)return;
 const as=evAppts(el),col=el.closest('.cg-col'),r=el.getBoundingClientRect();
 drag={el,as,col,x:e.clientX,y:e.clientY,pt:e.pointerType,id:e.pointerId,on:false,long:false,grab:e.clientY-r.top,movable:as.every(a=>a.status!=='done')};
 if(drag.pt!=='mouse')drag.timer=setTimeout(()=>{if(!drag)return;drag.long=true;navigator.vibrate?.(10);el.classList.add('lift')},400);
});
document.addEventListener('pointermove',e=>{
 if(!drag||e.pointerId!==drag.id)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y,far=Math.hypot(dx,dy);
 if(!drag.on){
  if(drag.pt!=='mouse'&&!drag.long){if(far>8){clearTimeout(drag.timer);drag=null}return} // let the page scroll
  if(far<(drag.pt==='mouse'?4:6)||!drag.movable)return;
  drag.on=true;drag.el.classList.add('drag');drag.el.setPointerCapture?.(e.pointerId);
 }
 const col=document.elementsFromPoint(e.clientX,e.clientY).find(x=>x.classList?.contains('cg-col'))||drag.col;
 const[h0,h1]=col.dataset.h.split(',').map(Number),r=col.getBoundingClientRect(),dur=drag.as[0].dur;
 let m=h0*60+Math.round(((e.clientY-drag.grab-r.top)/r.height*(h1-h0)*60)/15)*15;m=Math.max(0,Math.min(24*60-dur,m));
 if(col!==drag.el.parentElement){col.appendChild(drag.el);drag.el.style.left='2px';drag.el.style.width='calc(100% - 4px)'}
 drag.el.style.top=`calc(var(--h)*${(m/60-h0).toFixed(3)})`;drag.to={date:col.dataset.x,time:fromMin(m)};drag.el.dataset.t=drag.to.time;
});
// once a touch drag has started, the page must not scroll under the finger
document.addEventListener('touchmove',e=>{if(drag?.long)e.preventDefault()},{passive:false});
function endDrag(e,cancel){
 if(!drag||e.pointerId!==drag.id)return;const d=drag;drag=null;clearTimeout(d.timer);d.el.classList.remove('lift');
 if(d.on){noClickUntil=Date.now()+400;const a=d.as[0];
  if(cancel||!d.to||(d.to.date===a.date&&d.to.time===a.time)){render();return}
  run(moveAppts,d.as.map(a=>a.id),d.to.date,d.to.time);return}
 if(d.long&&!cancel){noClickUntil=Date.now()+400;openCtx(d.el,e.clientX,e.clientY)}
}
document.addEventListener('pointerup',e=>endDrag(e,false));
document.addEventListener('pointercancel',e=>endDrag(e,true));
document.addEventListener('contextmenu',e=>{const el=e.target.closest('.ev');if(!el)return;e.preventDefault();if(e.pointerType&&e.pointerType!=='mouse'||drag?.pt&&drag.pt!=='mouse')return;openCtx(el,e.clientX,e.clientY)});
async function moveAppts(ids,date,time){
 const as=ids.map(id=>S.appts.find(a=>a.id===id)),old=as.map(a=>({a,date:a.date,time:a.time}));
 for(const a of as){a.date=date;a.time=time;if(!await db.save('appts',a))return}
 cal.d=date;render();
 toast(`${as.length>1?'Часът на групата е':'Часът е'} преместен: ${fDL(date)}, ${time}.`,{undo:()=>run(async()=>{for(const o of old){o.a.date=o.date;o.a.time=o.time;await db.save('appts',o.a)}cal.d=old[0].date;render();toast('Върнато.')})});
}
function openCtx(el,x,y){
 const as=evAppts(el),a=as[0],one=as.length===1,ids=as.map(a=>a.id).join(',');
 const it=(act,label,o={})=>`<button role="menuitem" data-act="${act}" data-id="${o.id||a.id}"${o.x?` data-x="${o.x}"`:''}${o.cls?` class="${o.cls}"`:''}>${label}</button>`;
 const items=[it('ev','Отвори',{id:ids})];
 if(one&&a.status==='planned'){
  items.push(a.kind==='Тренировка'?it('logAppt','Започни тренировка'):it('apDone','Отбележи проведен'));
  items.push(it('apSet','Отмени часа',{x:'cancel'}));
 }else if(one)items.push(it('apSet','Върни като планиран',{x:'planned'}));
 items.push(it('dupAppt','Дублирай за следващата седмица',{id:ids}),it('delAppt',one?'Изтрий':`Изтрий всички (${as.length})`,{id:ids,cls:'danger'}));
 const m=$('#ctx');m.innerHTML=items.join('');m.hidden=false;
 const r=m.getBoundingClientRect(),W=innerWidth,H=innerHeight;
 if(x==null){const er=el.getBoundingClientRect();x=er.left+8;y=er.top+8}
 m.style.left=Math.max(8,Math.min(x,W-r.width-8))+'px';m.style.top=Math.max(8,Math.min(y,H-r.height-8))+'px';
 m.querySelector('button').focus();
}
function closeCtx(e){const m=$('#ctx');if(!m||m.hidden||(e&&m.contains(e.target)))return;m.hidden=true}
$('#ctx').addEventListener('click',()=>setTimeout(closeCtx));
addEventListener('scroll',()=>closeCtx(),{passive:true});
addEventListener('resize',()=>closeCtx());
document.addEventListener('keydown',e=>{
 const m=$('#ctx');
 if(!m.hidden){const bs=[...m.querySelectorAll('button')],i=bs.indexOf(document.activeElement);
  if(e.key==='Escape'){m.hidden=true;e.preventDefault()}
  else if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();bs[(i+(e.key==='ArrowDown'?1:-1)+bs.length)%bs.length].focus()}
  return}
 const el=document.activeElement?.closest?.('.ev');if(el&&(e.key==='ContextMenu'||(e.shiftKey&&e.key==='F10'))){e.preventDefault();openCtx(el)}
});

/* ---------- boot ---------- */
// a password-only session of an account with 2FA stops at the code screen
async function enter(){
 const{data}=await sb.auth.mfa.getAuthenticatorAssuranceLevel();
 if(data?.nextLevel==='aal2'&&data.currentLevel!=='aal2'){S=null;render.mfa=true;render();return}
 const{data:l}=await sb.auth.mfa.listFactors();mfa.on=l?.totp?.[0]?.id||null;
 await start();
}
const SKEL=`<div class="skel" aria-busy="true" aria-label="Зареждане"><i style="width:55%;height:44px"></i><i style="width:35%"></i><div class="skg"><i></i><i></i><i></i><i></i></div><i style="height:64px"></i><i style="height:64px"></i><i style="height:64px"></i></div>`;
async function start(){
 $('#main').innerHTML=SKEL;
 try{await loadAll()}catch(e){console.error(e);S=null;document.body.classList.add('out');$('#main').innerHTML=`<div class="login"><div class="login-f"><div class="brand big">${LOGO}<b>Тимов</b></div><p class="err" role="alert">Данните не се заредиха — провери връзката.</p><button class="btn pri wide" data-act="retry">Опитай пак</button></div></div>`;return}
 render();
}
setTheme(localStorage.getItem('theme')||'system');
matchMedia('(prefers-color-scheme: dark)').addEventListener('change',()=>setTheme(localStorage.getItem('theme')||'system'));
sb.auth.onAuthStateChange(ev=>{if(ev==='SIGNED_OUT'&&(S||render.mfa)){S=null;me=null;render.mfa=false;render()}});
const{data:{session}}=await sb.auth.getSession();
if(session){me=session.user;await enter()}else render();
