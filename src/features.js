/* =====================================================================
   6. ШИНЭ БОЛОМЖУУД — theme, haptics, confetti, Wrapped, reach map,
      seats, price calendar, live tracking, stamps/badges, family miles
   ===================================================================== */

/* ---------- Utilities ---------- */
function haptic(p=10){ try{ if(navigator.vibrate) navigator.vibrate(p); }catch(e){} }
function hash(str){ let h=2166136261; for(const c of str){ h^=c.charCodeAt(0); h=Math.imul(h,16777619); } return h>>>0; }
function seeded(seed){ let h=hash(seed); return ()=>{ h=(h*1103515245+12345)>>>0; return (h>>>16)/65536; }; }
function countIn(root){
  root.querySelectorAll('[data-count]').forEach(el=>{
    const to=+el.dataset.count, t0=performance.now(), d=1300;
    const f=t=>{ const k=Math.min(1,(t-t0)/d), e=1-Math.pow(1-k,4); el.textContent=fmt(Math.round(to*e)); if(k<1) requestAnimationFrame(f); };
    requestAnimationFrame(f);
  });
}

/* ---------- Theme ---------- */
function getTheme(){ try{ return localStorage.getItem('bs-theme')||'light'; }catch(e){ return 'light'; } }
function applyTheme(t=getTheme()){
  const ph=$('#phone'); ph.classList.toggle('t-dark',t==='dark'); ph.classList.toggle('t-gold',t==='gold');
  const meta=document.querySelector('meta[name=theme-color]'); if(meta) meta.content = t==='light' ? '#F2F5F9' : '#0A101A';
  if(window.innerWidth<860) document.body.style.background = t==='light' ? '#F2F5F9' : '#0A101A';
}
function setTheme(t){ try{ localStorage.setItem('bs-theme',t); }catch(e){} applyTheme(t); haptic(12); render(); }
function themeHTML(){
  const t=getTheme(), opts=[['light','Цайвар',['#F2F5F9','#1F5EDB','#FFFFFF']],['dark','Харанхуй',['#0A101A','#5B8DEF','#141C2A']],['gold','Gold',['#0A0805','#E2B33C','#2A2416']]];
  return `<div class="theme-sw">${opts.map(([k,l,c])=>`<button class="${t===k?'on':''}" onclick="setTheme('${k}')"><div class="pv" style="background:${c[0]}"><i style="background:${c[2]}"></i><i style="background:${c[1]};width:26px"></i><i style="background:${c[2]}"></i></div>${l}</button>`).join('')}</div>`;
}
applyTheme();

/* ---------- Confetti ---------- */
function confetti(o={}){
  const ph=$('#phone'), c=document.createElement('canvas'); c.className='confetti';
  const W=ph.clientWidth, H=ph.clientHeight, dpr=Math.min(2,window.devicePixelRatio||1);
  c.width=W*dpr; c.height=H*dpr; ph.appendChild(c); const x=c.getContext('2d'); x.scale(dpr,dpr);
  const cols=['#FFC83D','#1F5EDB','#16A34A','#E5484D','#7457F5','#0EA5A4','#F2711C','#FF8FA3'];
  const P=Array.from({length:o.n||150},()=>({ x:W/2+(Math.random()-.5)*80, y:H*(o.y||.45), vx:(Math.random()-.5)*15, vy:-Math.random()*17-6,
    w:6+Math.random()*6, h:8+Math.random()*9, r:Math.random()*6, vr:(Math.random()-.5)*.45, c:cols[Math.random()*cols.length|0], s:Math.random()<.3 }));
  const t0=performance.now(), D=2700;
  (function f(t){ const e=t-t0; x.clearRect(0,0,W,H);
    P.forEach(p=>{ p.vy+=.42; p.vx*=.985; p.vy*=.988; p.x+=p.vx; p.y+=p.vy; p.r+=p.vr;
      x.save(); x.translate(p.x,p.y); x.rotate(p.r); x.globalAlpha=Math.max(0,1-e/D); x.fillStyle=p.c;
      if(p.s){ x.beginPath(); x.arc(0,0,p.w/2,0,7); x.fill(); } else x.fillRect(-p.w/2,-p.h/2,p.w,p.h*Math.abs(Math.cos(p.r*2))+2);
      x.restore(); });
    if(e<D) requestAnimationFrame(f); else c.remove();
  })(t0);
  haptic([18,40,18]);
}

/* ---------- Mock data ---------- */
const COORDS = { ULN:[47.843,106.767], NRT:[35.772,140.393], KIX:[34.427,135.244], ICN:[37.460,126.441], PUS:[35.180,128.938],
  PEK:[40.080,116.585], HKG:[22.308,113.918], BKK:[13.690,100.750], IST:[41.262,28.742], FRA:[50.033,8.570] };
const FLAG = { NRT:'🇯🇵', KIX:'🇯🇵', ICN:'🇰🇷', PUS:'🇰🇷', PEK:'🇨🇳', HKG:'🇭🇰', BKK:'🇹🇭', IST:'🇹🇷', FRA:'🇩🇪' };
const WRAP = { year:2026, flights:14, km:32400, earth:81, hours:41, movies:27, miles:32400,
  cities:[['Сөүл',4],['Токио',3],['Франкфурт',2],['Бээжин',2],['Бангкок',1]], longest:'УБ → Франкфурт · 6,920 км',
  persona:{ t:'Ази судлаач', ic:'ph-compass', d:'Таны нислэгийн 70% нь Азийн хотууд руу байлаа. Шинэ газар нээх дуртай аялагч!' } };
const FAMILY = [
  { id:'BS 2233 4455', name:'Сараа',    rel:'Эхнэр', miles:12300, c:'linear-gradient(135deg,#F9A8D4,#DB2777)' },
  { id:'BS 3344 5566', name:'Тэмүүлэн', rel:'Хүү',   miles:4100,  c:'linear-gradient(135deg,#7DD3FC,#2563EB)' },
  { id:'BS 4455 6677', name:'Номин',    rel:'Охин',  miles:2650,  c:'linear-gradient(135deg,#86EFAC,#16A34A)' },
];
const STAMPS = [
  { c:'Япон', f:'🇯🇵', d:'2026.11', col:'#E5484D', r:-8, sh:'round' }, { c:'Солонгос', f:'🇰🇷', d:'2026.10', col:'#1F5EDB', r:6 },
  { c:'Хятад', f:'🇨🇳', d:'2026.05', col:'#D97706', r:-4, sh:'round' }, { c:'Герман', f:'🇩🇪', d:'2026.07', col:'#7457F5', r:9 },
  { c:'Тайланд', f:'🇹🇭', d:'2025.12', col:'#0EA5A4', r:-10 }, { c:'Турк', f:'🇹🇷', d:'2025.08', col:'#E5484D', r:5, sh:'round' },
  { c:'Франц', f:'🇫🇷', lock:1 }, { c:'Сингапур', f:'🇸🇬', lock:1 }, { c:'Вьетнам', f:'🇻🇳', lock:1 },
];
const BADGES = [
  { t:'Анхны нислэг', ic:'ph-airplane-takeoff', e:1 }, { t:'10 нислэг', ic:'ph-trophy', e:1 }, { t:'Шөнийн шувуу', ic:'ph-moon-stars', e:1 },
  { t:'Европ аялагч', ic:'ph-castle-turret', e:1 }, { t:'Дэлхий тойрогч', ic:'ph-globe-hemisphere-west', p:81 }, { t:'Gold гишүүн', ic:'ph-crown-simple', p:65 },
];

/* Суудлын зураг — TODO: MIAT-ын бодит зургийн замыг энд оруулна (жишээ: 'img/seat-business.jpg') */
const SEAT_PHOTOS = {
  business_789: ['img/business-787-1.jpg','img/business-787-2.jpg','img/business-787-3.jpg'],  // MIAT 787-9 бизнес
  standard_789: ['img/economy-787-2.jpg','img/economy-787-1.jpg','img/economy-787-3.jpg'],   // MIAT 787-9 энгийн
  window_789:   ['img/economy-787-1.jpg','img/economy-787-3.jpg'],
  legroom_789:  ['img/economy-787-3.jpg','img/economy-787-2.jpg'],
  business: [], legroom: [], standard: [], window: [],   // TODO: 737-800 зургууд
};
function photosOf(k){ const p=SEAT_PHOTOS[k+'_'+(state.ac||'')] || SEAT_PHOTOS[k] || []; return Array.isArray(p) ? p : (p ? [p] : []); }
const SEAT_TYPES = [
  { k:'business', t:'Бизнес', d:'Бүрэн хэвтдэг · 2-2 байрлал', price:'Бизнес тийзэнд багтсан', g:'linear-gradient(135deg,#8B74FF,#4B2FC9)', ic:'ph-armchair',
    feats:[['ph-bed','180° бүрэн хэвтдэг'],['ph-television-simple','Хувийн дэлгэц'],['ph-plug','Залгуур, USB'],['ph-fork-knife','Тусгай цэс']] },
  { k:'legroom', t:'Хөлийн зай их', d:'Exit эгнээ · 7, 15-р эгнээ', price:'3,000 миль', g:'linear-gradient(135deg,#2DD4BF,#0E7C86)', ic:'ph-person-simple',
    feats:[['ph-arrows-out-line-vertical','Хөлийн зай 38"'],['ph-door-open','Гарцын ойр'],['ph-airplane-landing','Түрүүлж буух'],['ph-warning','15+ насны зорчигч']] },
  { k:'standard', t:'Энгийн', d:'3-3 байрлал', price:'Үнэгүй', g:'linear-gradient(135deg,#7FA8F5,#2D5FD6)', ic:'ph-seat',
    feats:[['ph-arrows-out-line-vertical','Хөлийн зай 31"'],['ph-arrows-left-right','Өргөн 17"'],['ph-usb','USB цэнэглэгч'],['ph-wifi-high','Wi-Fi']] },
  { k:'window', t:'Цонхны тал', d:'A ба F суудлууд', price:'Үнэгүй', g:'linear-gradient(135deg,#7DD3FC,#0284C7)', ic:'ph-sun-horizon',
    feats:[['ph-mountains','Үзэсгэлэнт харагдац'],['ph-moon','Тайван унтах'],['ph-camera','Зураг авах'],['ph-hand','Түшлэгтэй хана']] },
];
const range=(a,b)=>Array.from({length:b-a+1},(_,k)=>a+k);
/* Онгоцны зураглал — MIAT-ын албан ёсны seat map-аас яг тулгасан. TODO: API-аас ирэх үед энэ бүтцээр map хийнэ */
const AIRCRAFT = {
  '738': { name:'Boeing 737-800', fw:300, seat:33, layout:[
    { fac:[['lav','l'],['galley','r']] }, { exit:1 }, { fac:[['galley','l'],['galley','r']] },
    { cab:'business', rows:range(1,3), g:[['A','B'],['D','E']], bass:true },
    { cab:'economy', rows:range(6,31), g:[['A','B','C'],['D','E','F']], bass:true, leg:[6,14,15], exitBefore:[14,15], wing:[11,20] },
    { fac:[['lav','l'],['lav','r']] }, { exit:1 }, { fac:[['galley','c']] } ] },
  '789': { name:'Boeing 787-9', fw:342, seat:27, layout:[
    { fac:[['lav','l'],['galley','r']] }, { exit:1 }, { fac:[['galley','c'],['lav','r']] },
    { cab:'business', pod:true, rows:range(1,8), g:[['A'],['E','F'],['J']], missing:{8:['A','J']} },
    { exit:1 }, { fac:[['lav','l'],['galley','c'],['galley','r']] },
    { cab:'economy', rows:range(10,24), g:[['A','B','C'],['D','E','F'],['G','H','J']], bass:true, leg:[10], missing:{24:['D','E','F']}, wing:[10,24] },
    { fac:[['lav','l'],['lav','c'],['lav','r']] }, { fac:[['lavA','c']] }, { exit:1 },
    { cab:'economy', rows:range(25,38), g:[['A','B','C'],['D','E','F'],['G','H','J']], bass:true, leg:[25], missing:{38:['A','J']} },
    { fac:[['galley','l'],['galley','c'],['lav','r']] }, { exit:1 }, { fac:[['galley','l'],['galley','r']] }, { fac:[['galley','c']] } ] },
};
const LONG_HAUL=['FRA','IST','NRT','ICN','BKK'];
function acFor(f){ const d=f.from==='ULN'?f.to:f.from; return LONG_HAUL.includes(d)?'789':'738'; }
function acCfg(){ return AIRCRAFT[state.ac||'738']; }
function allSeats(ac){ const out=[]; AIRCRAFT[ac].layout.filter(s=>s.cab).forEach(s=>s.rows.forEach(r=>s.g.flat().forEach(L=>{ if(!(s.missing&&s.missing[r]&&s.missing[r].includes(L))) out.push({ id:r+L, r, s }); }))); return out; }
function secOf(id){ const r=parseInt(id); return acCfg().layout.find(s=>s.cab&&s.rows.includes(r)); }

/* ---------- API өргөтгөл (TODO: MIAT endpoint-ууд) ---------- */
function fareMonth(from,to,ym){
  const dest=from==='ULN'?to:from, base=AIRPORTS[dest].price, [Y,M]=ym.split('-').map(Number), n=new Date(Y,M,0).getDate(), out={};
  for(let d=1; d<=n; d++){
    const date=`${ym}-${String(d).padStart(2,'0')}`, r=seeded(from+to+date), wd=new Date(Y,M-1,d).getDay();
    const f=.72+r()*.55+((wd===5||wd===0)?.1:0);
    out[date]={ price:Math.round(base*f/5000)*5000, award: r()>.22 };
  }
  return out;
}
function seatMap(seed){
  const r=seeded(seed), occ=[];
  allSeats(state.ac||'738').forEach(x=>{ const leg=(x.s.leg||[]).includes(x.r); if(r()<(x.s.cab==='business'?.45:leg?.6:.42)) occ.push(x.id); });
  return { occ };
}
Object.assign(API, {
  getFareCalendar:(from,to,ym)=>call('GET',CONFIG.BOOKING_URL,`/fares/calendar?from=${from}&to=${to}&month=${ym}`,null,()=>fareMonth(from,to,ym)),
  getSeatMap:(flight,date)=>call('GET',CONFIG.BOOKING_URL,`/flights/${flight}/seatmap?date=${date}`,null,()=>seatMap(flight+date)),
  getFlightStatus:(flight,date)=>call('GET',CONFIG.BOOKING_URL,`/flights/${flight}/status?date=${date}`,null,()=>({ status:'airborne' })),
  getFamily:()=>call('GET',CONFIG.BASE_URL,'/members/me/family',null,()=>FAMILY),
  transferMiles:(to,amount)=>call('POST',CONFIG.BASE_URL,'/members/me/transfers',{to,amount},()=>{
    if(DB.member.miles<amount) throw new Error('Миль хүрэлцэхгүй');
    DB.member.miles-=amount; const f=FAMILY.find(x=>x.id===to); if(f) f.miles+=amount;
    DB.transactions.unshift({ id:'t'+Date.now(), date:today(), type:'burn', title:`Миль бэлэглэсэн → ${f?f.name:to}`, amount:-amount, note:'Шилжүүлэг' });
    return { balance:DB.member.miles };
  }),
  getWrapped:(year)=>call('GET',CONFIG.BASE_URL,`/members/me/wrapped/${year}`,null,()=>WRAP),
  getAchievements:()=>call('GET',CONFIG.BASE_URL,'/members/me/achievements',null,()=>({ stamps:STAMPS, badges:BADGES })),
});
const _createBooking = API.createBooking;
API.createBooking = async req => {
  const seat=state.seat, b=await _createBooking({ ...req, seat: seat?seat.id:undefined });
  if(seat){
    b.seat=seat.id; const d=DB.bookings.find(x=>x.pnr===b.pnr); if(d) d.seat=seat.id;
    if(seatTypeOf(seat.id)==='legroom'){ DB.member.miles-=3000; DB.transactions.unshift({ id:'t'+Date.now()+'s', date:today(), type:'burn', title:`Суудал ${seat.id} · хөлийн зай`, amount:-3000, note:b.flight }); }
  }
  return b;
};

/* =====================================================================
   BLUE SKY WRAPPED
   ===================================================================== */
const STORY_BG = [
  'linear-gradient(160deg,#1B2B6B 0%,#5B3FD1 55%,#C04BD8 100%)', 'linear-gradient(160deg,#0E4BB8 0%,#16A3B8 100%)',
  'linear-gradient(160deg,#FF6A88 0%,#FF9A3D 100%)', 'linear-gradient(160deg,#0D1B2A 0%,#2A3A5E 100%)',
  'linear-gradient(160deg,#E2A91E 0%,#B5700A 100%)', 'linear-gradient(160deg,#0EA5A4 0%,#0A2463 100%)',
  'linear-gradient(160deg,#5B3FD1 0%,#1B2B6B 100%)',
];
function storySlides(){
  const w=WRAP, m=DB.member, max=w.cities[0][1];
  return [
    `<i class="ph-duotone ph-airplane-tilt st-art"></i><div class="st-k">Blue Sky Wrapped</div><div class="st-big">${w.year}</div><div class="st-mid">Таны тэнгэрийн жил ✨</div><div class="st-p">Энэ жил хамтдаа хаа хүрснийг харцгаая. Баруун талд товшоод цааш үзээрэй.</div>`,
    `<i class="ph-duotone ph-globe-hemisphere-east st-art"></i><div class="st-k">Та энэ жил</div><div class="st-big"><span data-count="${w.flights}">0</span></div><div class="st-mid">удаа нислээ</div>
     <div class="st-ring"><svg width="170" height="170"><circle cx="85" cy="85" r="70" stroke="rgba(255,255,255,.2)" stroke-width="12" fill="none"/><circle class="f" cx="85" cy="85" r="70" stroke="#fff" stroke-width="12" fill="none" stroke-linecap="round" style="--to:${(440-440*w.earth/100).toFixed(0)}"/></svg><div class="c"><div>${w.earth}%<small>дэлхийг тойрсон</small></div></div></div>
     <div class="st-p"><b data-count="${w.km}">0</b> км замыг агаараар туулсан</div>`,
    `<i class="ph-duotone ph-map-pin st-art"></i><div class="st-k">Хамгийн их очсон хот</div><div class="st-mid" style="font-size:58px">${w.cities[0][0]}</div><div class="st-p">${w.cities[0][1]} удаа. Таны хоёр дахь гэр 🏠</div>
     <div class="st-bars2">${w.cities.map(([c,n],i)=>`<div><b>${c}</b><em style="width:${Math.round(n/max*150)+40}px;animation-delay:${(.6+i*.12).toFixed(2)}s">${n}×</em></div>`).join('')}</div>`,
    `<i class="ph-duotone ph-clock-countdown st-art"></i><div class="st-k">Агаарт өнгөрүүлсэн</div><div class="st-big"><span data-count="${w.hours}">0</span><span style="font-size:40px;letter-spacing:-1px"> цаг</span></div><div class="st-p">Энэ нь <b>${w.movies} бүтэн кино</b> үзэх хугацаа 🎬</div><div class="st-chip"><i class="ph-bold ph-ruler"></i>Хамгийн урт: ${w.longest}</div>`,
    `<i class="ph-duotone ph-coins st-art"></i><div class="st-k">Цуглуулсан миль</div><div class="st-big" style="font-size:74px">+<span data-count="${w.miles}">0</span></div><div class="st-p">Үүний ачаар та <b>${m.tier}</b> түвшинд хүрлээ</div><div class="st-chip"><i class="ph-fill ph-medal"></i>${m.tier} гишүүн</div>`,
    `<div class="st-icon"><i class="ph-duotone ${w.persona.ic}"></i></div><div class="st-k">Таны аялагчийн төрөл</div><div class="st-mid" style="font-size:48px">${w.persona.t}</div><div class="st-p">${w.persona.d}</div>`,
    `<div class="st-card"><div class="row"><div><div style="font-size:11px;font-weight:800;color:#8C96A8;letter-spacing:1.5px">BLUE SKY WRAPPED</div><div style="font-size:28px;font-weight:800;letter-spacing:-.6px">${w.year}</div></div>
       <div class="tile violet" style="width:54px;height:54px;background:#F0ECFF;color:#7457F5"><i class="ph-duotone ${w.persona.ic}"></i></div></div>
       <div class="g"><div><b>${w.flights}</b><small>Нислэг</small></div><div><b>${fmt(w.km)}</b><small>Километр</small></div><div><b>${w.hours}ц</b><small>Агаарт</small></div><div><b>+${(w.miles/1000).toFixed(1)}K</b><small>Миль</small></div></div>
       <div style="font-size:13px;font-weight:700;color:#3A4659">🏆 ${w.persona.t} &nbsp;·&nbsp; 🏠 ${w.cities[0][0]} &nbsp;·&nbsp; 🥈 ${m.tier}</div></div>
     <div class="st-actions"><button class="btn sun" onclick="shareWrapped()"><i class="ph-bold ph-share-network"></i>Хуваалцах</button><button class="btn ghost" style="margin:0;width:110px" onclick="closeStory()">Хаах</button></div>`,
  ];
}
let story=null;
function openWrapped(){
  haptic(15); API.getWrapped(WRAP.year);
  const el=document.createElement('div'); el.className='story';
  el.innerHTML=`<div class="st-bg"></div><div class="st-bars">${STORY_BG.map(()=>'<span><i></i></span>').join('')}</div>
    <div class="st-head"><div class="lg"><span><i class="ph-fill ph-airplane-tilt"></i></span>Blue Sky Wrapped</div><button class="st-x" onclick="closeStory()" aria-label="Хаах"><i class="ph-bold ph-x"></i></button></div>
    <div class="st-slide"></div><div class="st-tap l"></div><div class="st-tap r"></div>`;
  $('#phone').appendChild(el); story={ el, i:0 };
  el.querySelector('.st-tap.l').onclick=()=>storyGo(story.i-1);
  el.querySelector('.st-tap.r').onclick=()=>storyGo(story.i+1);
  let ht; el.addEventListener('pointerdown',()=>{ ht=setTimeout(()=>el.classList.add('paused'),180); });
  ['pointerup','pointerleave','pointercancel'].forEach(ev=>el.addEventListener(ev,()=>{ clearTimeout(ht); el.classList.remove('paused'); }));
  el.querySelector('.st-bars').addEventListener('animationend',e=>{ if(e.target.parentElement.classList.contains('cur')) storyGo(story.i+1,true); });
  storyGo(0);
}
function storyGo(i,auto){
  if(!story) return; const n=STORY_BG.length;
  if(i<0) i=0; if(i>=n){ if(!auto) closeStory(); return; }
  story.i=i; const el=story.el;
  el.querySelector('.st-bg').style.background=STORY_BG[i];
  el.querySelectorAll('.st-bars span').forEach((s,k)=>{ s.className = k<i?'done' : k===i?'cur' : ''; });
  el.classList.toggle('last', i===n-1);
  const sl=el.querySelector('.st-slide'); sl.innerHTML=storySlides()[i]; countIn(sl); haptic(6);
  if(i===n-1) setTimeout(()=>confetti({n:120,y:.35}),450);
}
function closeStory(){ if(!story) return; const el=story.el; story=null; el.classList.add('out'); setTimeout(()=>el.remove(),350); }
async function shareWrapped(){
  const w=WRAP, text=`Миний ${w.year} оны Blue Sky Wrapped ✈️\n${w.flights} нислэг · ${fmt(w.km)} км · ${w.hours} цаг агаарт\nТөрөл: ${w.persona.t}`;
  try{ if(navigator.share){ await navigator.share({ title:'Blue Sky Wrapped', text }); return; } await navigator.clipboard.writeText(text); toast('Хуулагдлаа','ph-copy'); }
  catch(e){ toast('Хуваалцах боломжгүй','ph-info'); }
}

/* =====================================================================
   VIEWS — reach map, seats, tracking, family
   ===================================================================== */
function bearing(a,b){
  const r=Math.PI/180, [la1,lo1]=a.map(v=>v*r), [la2,lo2]=b.map(v=>v*r), dl=lo2-lo1;
  return Math.atan2(Math.sin(dl)*Math.cos(la2), Math.cos(la1)*Math.sin(la2)-Math.sin(la1)*Math.cos(la2)*Math.cos(dl));
}
function seatTypeOf(id){ const s=secOf(id), r=parseInt(id); if(!s) return 'standard'; return s.cab==='business' ? 'business' : (s.leg||[]).includes(r) ? 'legroom' : 'standard'; }
function seatPos(id){ const s=secOf(id); if(!s) return ''; const L=id.replace(/^\d+/,''), g=s.g, flat=g.flat();
  if(L===flat[0]||L===flat[flat.length-1]) return 'Цонх';
  if(g.some(gr=>gr.length>1&&(gr[0]===L||gr[gr.length-1]===L))) return (s.cab==='business'&&g.length===3) ? 'Төв' : 'Гарц';
  return 'Дунд'; }
function seatTypesFor(biz){
  const AC=acCfg(), eco=AC.layout.filter(s=>s.cab==='economy'), legRows=eco.flatMap(s=>s.leg||[]);
  return SEAT_TYPES.filter(t=>biz ? t.k!=='legroom' : t.k!=='business').map(t=>({ ...t,
    d: t.k==='business' ? (AC.layout.find(s=>s.cab==='business').pod ? '1-2-1 · бүрэн хэвтдэг pod' : '2-2 · өргөн суудал')
     : t.k==='legroom' ? `${legRows.join(', ')}-р эгнээ · exit/bulkhead`
     : t.k==='standard' ? (eco[0].g.length===3 ? '3-3-3 байрлал' : '3-3 байрлал')
     : t.k==='window' ? `${eco[0].g.flat()[0]} ба ${eco[0].g.flat().slice(-1)[0]} суудлууд` : t.d }));
}
function facIcon(t){
  if(t==='lavA') return '<span class="fi wide"><i class="ph-fill ph-toilet"></i><i class="ph-bold ph-wheelchair"></i></span>';
  return `<span class="fi"><i class="ph-fill ${t==='lav'?'ph-toilet':'ph-fork-knife'}"></i></span>`;
}
function photoHTML(k){
  const t=SEAT_TYPES.find(x=>x.k===k);
  const p=photosOf(k);
  return p.length ? `<img src="${p[0]}" alt="${t.t}" loading="lazy">` : `<div class="ph-ph" style="background:${t.g}"><i class="ph-duotone ${t.ic}"></i><span>Зураг удахгүй</span></div>`;
}
function seatRowHTML(){
  const s=state.seat;
  return `<div class="section"><div class="sh"><h3>Суудал</h3></div>
    <div class="card pax" style="cursor:pointer" onclick="state.view='seats';render();$('#screen').scrollTop=0">
      <div class="tile sm ${s?'blue':'ink'}"><i class="ph-duotone ph-seat"></i></div>
      <div style="flex:1"><b style="font-size:14px">${s ? `${s.id} · ${seatPos(s.id)}` : 'Суудал сонгох'}</b><div class="s">${s ? SEAT_TYPES.find(x=>x.k===seatTypeOf(s.id)).t : 'Зургаар нь харж сонгоно уу'} · ${AIRCRAFT[acFor(state.selected)].name}</div></div>
      <i class="ph-bold ph-caret-right" style="color:var(--muted)"></i></div></div>`;
}
function seatFeeRow(){ const s=state.seat; return s && seatTypeOf(s.id)==='legroom' ? `<div class="row"><span>Суудал ${s.id} (хөлийн зай)</span><b>3,000 миль</b></div>` : ''; }
function trackFlight(pnr){ const b=pnr ? DB.bookings.find(x=>x.pnr===pnr) : sortB(DB.bookings)[0]; if(!b) return toast('Идэвхтэй нислэг алга','ph-info'); state.trackPnr=b.pnr; go('trips','track'); }

Object.assign(VIEWS, {
  /* ---------- MILES REACH MAP ---------- */
  async reach(){
    loading();
    const m=await API.getProfile(); if(state.reachV==null) state.reachV=m.miles;
    const R=150, rr=d=>R*Math.sqrt(d/4500);
    const apts=Object.keys(AIRPORTS).filter(k=>k!=='ULN').map(k=>{ const b=bearing(COORDS.ULN,COORDS[k]), r=rr(AIRPORTS[k].mi); return { k, x:+(r*Math.sin(b)).toFixed(1), y:+(-r*Math.cos(b)).toFixed(1), need:awardMiles(AIRPORTS[k].mi,'Economy') }; });
    const LBL={ PUS:[-6,16,'middle'], KIX:[9,9,'start'], ICN:[-4,-9,'end'], NRT:[8,-6,'start'], PEK:[-9,4,'end'], HKG:[9,4,'start'], BKK:[9,4,'start'], IST:[0,-11,'middle'], FRA:[0,-11,'middle'] };
    const svg=`<svg viewBox="-170 -170 340 340">
      <defs><radialGradient id="rg"><stop offset="0" stop-color="#3B82F6" stop-opacity=".55"/><stop offset="1" stop-color="#3B82F6" stop-opacity=".1"/></radialGradient></defs>
      <circle class="rdisc" id="rdisc" r="${R}" fill="url(#rg)" style="transform:scale(0)"/>
      ${[[1000,'15K'],[2000,'25K'],[3000,'35K'],[4500,'60K']].map(([d,l])=>`<circle class="rring" r="${rr(d).toFixed(1)}"/><text class="rlab" x="0" y="${(-rr(d)+12).toFixed(1)}" text-anchor="middle">${l}</text>`).join('')}
      <text class="rlab" x="0" y="-160" text-anchor="middle">Х</text><text class="rlab" x="163" y="3" text-anchor="middle">З</text><text class="rlab" x="0" y="166" text-anchor="middle">Ө</text><text class="rlab" x="-163" y="3" text-anchor="middle">Б</text>
      ${apts.map(a=>`<path class="rroute" id="rt-${a.k}" d="M0 0 Q${(a.x/2+a.y*.18).toFixed(1)} ${(a.y/2-a.x*.18).toFixed(1)} ${a.x} ${a.y}"/>`).join('')}
      ${apts.map(a=>{ const [dx,dy,an]=LBL[a.k]||[8,4,'start']; return `<g class="apt" id="ap-${a.k}" onclick="toast('${AIRPORTS[a.k].city}: ${fmt(a.need)} миль','ph-map-pin')" style="cursor:pointer"><circle class="pulse" cx="${a.x}" cy="${a.y}" r="6"/><circle class="d" cx="${a.x}" cy="${a.y}" r="4.5"/><text x="${a.x+dx}" y="${a.y+dy}" text-anchor="${an}">${AIRPORTS[a.k].city}</text></g>`; }).join('')}
      <circle class="uln-pulse" r="6"/><circle r="7.5" fill="#fff"/><circle r="3.5" fill="#0A2463"/><text x="0" y="23" text-anchor="middle" fill="#fff" font-size="11" font-weight="800">УБ</text>
    </svg>`;
    S(topbar('Миль газрын зураг',"go('home')") + `<div class="wrap">
      <p class="s" style="text-align:center;margin-top:6px">Милээрээ Улаанбаатараас хаа хүрч болохыг харна уу</p>
      <div class="reach-card">${svg}</div>
      <div class="miles-big"><b id="rV">${fmt(state.reachV)}</b> <span style="font-weight:800;color:var(--muted)">миль</span><small id="rC">&nbsp;</small></div>
      <input type="range" class="range" id="rRange" min="0" max="80000" step="500" value="${state.reachV}" oninput="updReach(+this.value)">
      <div class="row s" style="font-weight:700"><span>0</span><button style="color:var(--blue);font-weight:800" onclick="updReach(DB.member.miles,true)"><i class="ph-bold ph-arrow-counter-clockwise"></i> Миний үлдэгдэл</button><span>80K</span></div>
      <div id="rUnlock"></div>
      <div class="section"><div class="sh"><h3>Хүрч болох чиглэл</h3><span class="s" id="rCount"></span></div><div class="card list" id="rList"></div></div>
    </div>`);
    state.reachApts=apts; state._reachPrev=null;
    setTimeout(()=>updReach(state.reachV),250);
  },

  /* ---------- SEAT MAP ---------- */
  async seats(){
    const f=state.selected; if(!f) return go('book');
    state.ac=acFor(f); const AC=acCfg(), biz=state.cabin==='Business';
    loading();
    const sm=await API.getSeatMap(f.flight,f.date); state.seatOcc=sm.occ;
    const seatBtn=(r,L,s)=>{
      if(s.missing&&s.missing[r]&&s.missing[r].includes(L)) return '<span class="seat-gap"></span>';
      const id=r+L, occ=sm.occ.includes(id), off=biz!==(s.cab==='business'), t=seatTypeOf(id), w=seatPos(id)==='Цонх';
      const inner = s.cab==='business' ? '<i class="ph-fill ph-armchair"></i>' : t==='legroom' ? '<i class="ph-bold ph-arrows-out-simple"></i>' : '';
      return `<button class="seat ${s.cab==='business'?'biz':''} ${s.pod?'pod':''} ${t==='legroom'?'leg':''} ${occ?'occ':''} ${off?'off':''} ${state.seat&&state.seat.id===id?'sel':''}" data-id="${id}" data-t="${t}" data-w="${w?1:0}" onclick="pickSeat('${id}')" aria-label="${id}">${inner}<span class="sl">${L}</span></button>`; };
    const lineHTML=(s,cells,cls,rn)=>{ let h=''; cells.forEach((c,i)=>{ h+=`<div class="sg">${c}</div>`; if(i<cells.length-1) h+=`<div class="rn">${i===0?rn:''}</div>`; }); return `<div class="srow ${cls}">${h}</div>`; };
    let firstEco=true;
    const body=AC.layout.map(sec=>{
      if(sec.fac) return `<div class="fac">${['l','c','r'].map(p=>`<div class="fp ${p}">${sec.fac.filter(x=>x[1]===p).map(x=>facIcon(x[0])).join('')}</div>`).join('')}</div>`;
      if(sec.exit) return '<div class="exit-row door"><span>EXIT</span><span>EXIT</span></div>';
      const lbl = sec.cab==='business' ? '<div class="cab-lbl">Бизнес</div>' : (firstEco ? (firstEco=false,'<div class="cab-lbl">Энгийн</div>') : '');
      const bass = sec.bass ? `<div class="srow bassrow">${sec.g.map((gr,i)=>`<div class="sg" style="justify-content:center;min-width:calc(var(--s) * ${gr.length} + ${(gr.length-1)*4}px)">${(i===0||i===sec.g.length-1)?'<i class="ph-fill ph-baby"></i>':''}</div>${i<sec.g.length-1?'<div class="rn"></div>':''}`).join('')}</div>` : '';
      const letters = lineHTML(sec, sec.g.map(gr=>gr.map(L=>`<span class="lt">${L}</span>`).join('')), `letters ${sec.cab==='business'?'biz':''} ${sec.pod?'podrow':''}`, '');
      const rows = sec.rows.map(r=>((sec.exitBefore||[]).includes(r)?'<div class="exit-row"><span>EXIT</span><span>EXIT</span></div>':'') +
        lineHTML(sec, sec.g.map(gr=>gr.map(L=>seatBtn(r,L,sec)).join('')), `${sec.cab==='business'?'biz':''} ${sec.pod?'podrow':''}" data-row="${r}`, r)).join('');
      return lbl+bass+letters+rows;
    }).join('');
    const types=seatTypesFor(biz);
    S(topbar('Суудал сонгох',"state.view='checkout';render()",`<button class="icon-btn" onclick="seatPhoto('${biz?'business':'standard'}')"><i class="ph ph-images"></i></button>`) + `<div class="wrap">
      <p class="s" style="text-align:center;margin-top:6px">${AC.name} · MIAT ${f.flight} · ${cabinMn(state.cabin)}</p>
      <div class="carousel seat-types" style="margin-top:14px">${types.map(t=>`<div class="stype c-slide ${state.seatFilter===t.k?'on':''}" data-k="${t.k}" onclick="filterSeats('${t.k}')">
        <div class="ph-img">${photoHTML(t.k)}<span class="tag">${t.price}</span></div><div class="st-b row"><div><b>${t.t}</b><small>${t.d}</small></div>
        <span class="round-glass" style="background:var(--ink-50);color:var(--ink);border:none;width:34px;height:34px;font-size:15px" onclick="event.stopPropagation();seatPhoto('${t.k}')"><i class="ph-bold ph-arrows-out-simple"></i></span></div></div>`).join('')}</div>
      <div class="legend"><span><i style="background:var(--navy)"></i>Бизнес</span><span><i style="background:var(--teal-50);border:1.5px solid var(--teal)"></i>Хөлийн зай</span><span><i style="background:var(--card);border:1.5px solid #2B3F86"></i>Сул</span><span><i style="background:var(--ink-50)"></i>Захиалагдсан</span><span><i class="ph-fill ph-baby" style="width:auto;height:auto;font-size:13px"></i>Нярайн өлгий</span></div>
      <div class="fuselage ac-${state.ac}" id="fuselage" style="--fw:${AC.fw}px;--s:${AC.seat}px">
        <svg class="ck" viewBox="0 0 120 40" aria-hidden="true"><path d="M8 36 L20 16 L29 20 L21 38Z M35 15 L57 4 L57 25 L38 31Z M63 4 L85 15 L82 31 L63 25Z M91 20 L100 16 L112 36 L99 38Z"/></svg>
        ${body}
      </div>
      <div id="seatPanel">${seatPanelHTML()}</div>
    </div>`);
    // wings
    const fu=$('#fuselage'); AC.layout.filter(s=>s.wing).forEach(s=>{
      const r1=fu.querySelector(`[data-row="${s.wing[0]}"]`), r2=fu.querySelector(`[data-row="${s.wing[1]}"]`); if(!r1||!r2) return;
      const top=r1.offsetTop-10, h=r2.offsetTop+r2.offsetHeight-top+10;
      ['l','r'].forEach(side=>{ const w=document.createElement('div'); w.className='wing '+side; w.style.top=top+'px'; w.style.height=h+'px'; fu.appendChild(w); }); });
    if(state.seatFilter) filterSeats(state.seatFilter,true);
  },

  /* ---------- LIVE FLIGHT TRACKING ---------- */
  async track(){
    const b=DB.bookings.find(x=>x.pnr===state.trackPnr) || sortB(DB.bookings)[0]; if(!b) return go('trips');
    loading(); await API.getFlightStatus(b.flight,b.date);
    const dest=b.from==='ULN'?b.to:b.from, km=Math.round(AIRPORTS[dest].mi*1.609), dur=Math.round(AIRPORTS[dest].mi/7.2+35);
    const P='M48 196 Q175 30 302 168';
    S(topbar(`MIAT ${b.flight}`,"go('trips')",`<button class="icon-btn" onclick="haptic(10);toast('Нислэгийн мэдэгдэл асаалаа','ph-bell-ringing')"><i class="ph ph-bell-simple-ringing"></i></button>`) + `<div class="wrap">
      <div class="track-map" id="trkMap">
        <div class="trk-top"><span class="live">LIVE · DEMO</span><span style="font-size:12px;font-weight:700;opacity:.8">${mnShort(b.date)}</span></div>
        <svg viewBox="0 0 350 250" id="trkSvg">
          <path class="trk-path-bg" d="${P}"/><path class="trk-path" id="trkFg" d="${P}"/>
          <circle cx="48" cy="196" r="6" fill="#fff"/><circle cx="302" cy="168" r="6" fill="#FFD25C"/><circle class="uln-pulse" cx="302" cy="168" r="6" style="stroke:#FFD25C"/>
          <text x="48" y="222" text-anchor="middle" fill="#fff" font-size="16" font-weight="800">${b.from}</text><text x="48" y="238" text-anchor="middle" fill="rgba(255,255,255,.6)" font-size="11" font-weight="700">${b.dep}</text>
          <text x="302" y="194" text-anchor="middle" fill="#fff" font-size="16" font-weight="800">${b.to}</text><text x="302" y="210" text-anchor="middle" fill="rgba(255,255,255,.6)" font-size="11" font-weight="700">${b.arr}</text>
        </svg>
        <div class="trk-plane" id="trkPlane"><i class="ph-fill ph-airplane"></i></div>
      </div>
      <div class="card" style="margin-top:14px">
        <div class="row"><b style="font-size:15px">${AIRPORTS[b.from].city} → ${AIRPORTS[b.to].city}</b><span class="chip info" id="trkSt">Агаарт</span></div>
        <div class="trk-prog"><div id="trkBar" style="width:0"></div></div>
        <div class="row s" style="font-weight:700"><span>${b.dep} хөөрсөн</span><span id="trkEta">—</span></div>
      </div>
      <div class="trk-stats">
        <div class="card"><small>Өндөр</small><b id="tAlt">0 м</b></div><div class="card"><small>Хурд</small><b id="tSpd">0 км/ц</b></div>
        <div class="card"><small>Үлдсэн хугацаа</small><b id="tRem">—</b></div><div class="card"><small>Үлдсэн зай</small><b id="tDist">${fmt(km)} км</b></div>
      </div>
      <div class="section"><div class="sh"><h3>Нислэгийн явц</h3></div><div class="card" style="padding:8px 18px" id="trkPh">
        ${[['Хөөрсөн',b.dep,0],['Аялах өндөрт хүрсэн','11,000 м',.12],['Буулт эхэлсэн',addMin(b.arr,-25),.85],['Газардсан',b.arr,1]].map(([t,s2,th])=>`<div class="phase" data-th="${th}"><span class="dt"></span><b>${t}</b><small>${s2}</small></div>`).join('')}
      </div></div>
    </div>`);
    const fg=$('#trkFg'), L=fg.getTotalLength(); fg.style.strokeDasharray=L; const t0=performance.now(), CYC=30000;
    const tick=()=>{ if(!document.getElementById('trkFg')) return;
      const e=(performance.now()-t0)%(CYC+3500), p=Math.min(1,e/CYC);
      fg.style.strokeDashoffset=L*(1-p);
      const pt=fg.getPointAtLength(L*p), pt2=fg.getPointAtLength(Math.min(L,L*p+1)), pt0=fg.getPointAtLength(Math.max(0,L*p-1));
      const ang=Math.atan2(pt2.y-pt0.y, pt2.x-pt0.x)*180/Math.PI, sc=$('#trkSvg').clientWidth/350, pl=$('#trkPlane');
      pl.style.left=(pt.x*sc)+'px'; pl.style.top=(pt.y*sc)+'px'; pl.style.transform=`rotate(${ang+90}deg)`;
      const alt = p<.12 ? 11000*p/.12 : p>.85 ? 11000*Math.max(0,1-(p-.85)/.15) : 11000+Math.sin(e/900)*40;
      const spd = p>=1 ? 0 : p<.12 ? 280+570*p/.12 : p>.85 ? 850-600*(p-.85)/.15 : 850+Math.sin(e/700)*8;
      $('#tAlt').textContent=fmt(Math.round(alt/10)*10)+' м'; $('#tSpd').textContent=fmt(Math.round(spd))+' км/ц';
      const rem=Math.round(dur*(1-p)); $('#tRem').textContent = p>=1 ? 'Газардсан' : `${Math.floor(rem/60)}ц ${rem%60}м`;
      $('#tDist').textContent=fmt(Math.round(km*(1-p)))+' км'; $('#trkBar').style.width=(p*100)+'%';
      $('#trkEta').textContent = p>=1 ? `${b.arr} газардсан` : `${b.arr} газардана`;
      $('#trkSt').textContent = p>=1 ? 'Газардсан' : p>.85 ? 'Буулт' : p<.12 ? 'Өндөрлөж байна' : 'Агаарт';
      document.querySelectorAll('#trkPh .phase').forEach((ph,i,all)=>{ const th=+ph.dataset.th, next=all[i+1]?+all[i+1].dataset.th:2;
        ph.classList.toggle('on', p>=th); ph.classList.toggle('cur', p>=th && p<next && p<1); });
      requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  },

  /* ---------- FAMILY MILES ---------- */
  async family(){
    loading();
    const fam=await API.getFamily(), m=DB.member;
    const all=[{ id:m.id, name:m.name.split(' ')[0], rel:'Та', miles:m.miles, c:'linear-gradient(135deg,#FFD66B,#FF8A3D)' }, ...fam], tot=all.reduce((s,x)=>s+x.miles,0);
    S(topbar('Гэр бүлийн миль',"go('profile')",`<button class="icon-btn" onclick="toast('Гишүүн нэмэх — удахгүй','ph-user-plus')"><i class="ph-bold ph-user-plus"></i></button>`) + `<div class="wrap">
      <div class="fam-hero">
        <div class="row"><div><div style="font-size:13px;font-weight:700;opacity:.85">Гэр бүлийн нийт сан</div><div style="font-size:36px;font-weight:800;letter-spacing:-1px;margin-top:2px"><span data-count="${tot}">${fmt(tot)}</span><span style="font-size:15px;opacity:.75;margin-left:6px;letter-spacing:0">миль</span></div></div>
          <div class="avs">${all.map(x=>`<div class="avatar" style="background:${x.c}">${x.name[0]}</div>`).join('')}</div></div>
        <div class="share-bar">${all.map(x=>`<i style="width:${(x.miles/tot*100).toFixed(1)}%;background:${x.c}"></i>`).join('')}</div>
        <div style="display:flex;gap:10px;margin-top:18px"><button class="pill-glass" onclick="openGift()"><i class="ph-bold ph-gift"></i>Миль бэлэглэх</button><button class="pill-glass" onclick="myQR()"><i class="ph-bold ph-qr-code"></i>Миний QR</button></div>
      </div>
      <div class="section"><div class="sh"><h3>Гишүүд</h3><span class="s">${all.length} хүн</span></div>
        <div class="card list">${all.map(x=>`<div class="mem"><div class="avatar" style="background:${x.c}">${x.name[0]}</div><div style="flex:1;min-width:0"><b style="font-size:14px">${x.name}</b><div class="s">${x.rel} · ${x.id}</div></div>
          <div style="text-align:right"><b style="font-size:14px">${fmt(x.miles)}</b><div class="s">миль</div></div>${x.rel!=='Та'?`<button class="mini blue" style="margin-left:10px;padding:0 11px" onclick="openGift('${x.id}')" aria-label="Бэлэглэх"><i class="ph-bold ph-gift"></i></button>`:''}</div>`).join('')}</div></div>
      <div class="card" style="display:flex;gap:14px;align-items:center;margin-top:16px;background:var(--blue-50);box-shadow:none"><div class="tile" style="background:var(--card);color:var(--blue)"><i class="ph-duotone ph-lightbulb"></i></div><div class="s" style="color:var(--ink2)">Гэр бүлийн милийг нэгтгэж нэг шагналын тийз авах боломжтой.</div></div>
    </div>`);
  },
});

/* ---------- Reach helpers ---------- */
function updReach(V,setRange){
  const apts=state.reachApts; if(!apts||!$('#rdisc')) return; state.reachV=V;
  const rng=$('#rRange'); if(setRange) rng.value=V; rng.style.setProperty('--v',(V/80000*100)+'%');
  $('#rV').textContent=fmt(V);
  const D = V>=60000?4500 : V>=35000?3000 : V>=25000?2000 : V>=15000?1000 : 0;
  $('#rdisc').style.transform=`scale(${Math.sqrt(D/4500).toFixed(3)})`;
  const on=apts.filter(a=>a.need<=V), prev=state._reachPrev;
  apts.forEach(a=>{ const g=$('#ap-'+a.k), ok=a.need<=V; g.classList.toggle('on',ok); $('#rt-'+a.k).classList.toggle('on',ok);
    if(ok && prev && !prev.includes(a.k)){ g.classList.remove('new'); void g.getBBox(); g.classList.add('new'); } });
  if(prev && on.length>prev.length) haptic(18);
  state._reachPrev=on.map(a=>a.k);
  const bal=DB.member.miles;
  $('#rC').textContent = V===bal ? 'Таны одоогийн үлдэгдэл' : V>bal ? `Одоогийнхоос ${fmt(V-bal)} миль илүү` : `Одоогийнхоос ${fmt(bal-V)} миль бага`;
  const next=apts.filter(a=>a.need>V).sort((a,b)=>a.need-b.need)[0];
  $('#rUnlock').innerHTML = next ? `<div class="unlock"><i class="ph-duotone ph-lock-key-open"></i><div>Дахиад <b>${fmt(next.need-V)}</b> миль цуглуулбал <b>${AIRPORTS[next.k].city}</b> нээгдэнэ</div></div>`
                                 : `<div class="unlock"><i class="ph-duotone ph-confetti"></i><div>Бүх чиглэл нээлттэй! 🎉</div></div>`;
  $('#rCount').textContent=on.length+' хот';
  $('#rList').innerHTML = on.length ? on.slice().sort((a,b)=>a.need-b.need).map(a=>`<div class="city-row"><div class="fl">${FLAG[a.k]}</div><div style="flex:1"><b style="font-size:14px">${AIRPORTS[a.k].city}</b><div class="s">${fmt(a.need)} миль · ${durOf('ULN',a.k)}</div></div>
      <button class="mini blue" onclick="state.search.from='ULN';state.search.to='${a.k}';state.payPref='miles';go('book')">Захиалах</button></div>`).join('')
    : `<p class="s" style="padding:16px 0;text-align:center">Хамгийн ойрын чиглэл 15,000 милээс эхэлнэ</p>`;
}

/* ---------- Seat helpers ---------- */
function seatPanelHTML(){
  const s=state.seat; if(!s) return '';
  const t=seatTypeOf(s.id), T=SEAT_TYPES.find(x=>x.k===t), price = t==='legroom' ? '3,000 миль' : t==='business' ? 'Багтсан' : 'Үнэгүй';
  const ph = seatPos(s.id)==='Цонх' && t==='standard' ? 'window' : t;
  return `<div class="seat-panel"><div class="thumb" onclick="seatPhoto('${ph}')">${photoHTML(ph)}<span class="zoom"><i class="ph-bold ph-magnifying-glass-plus"></i></span></div>
    <div style="flex:1;min-width:0"><b style="font-size:18px">${s.id}</b><div class="s">${seatPos(s.id)} · ${T.t}</div><div style="font-weight:800;font-size:13px;margin-top:3px;color:var(--blue)">${price}</div></div>
    <button class="btn" onclick="confirmSeat()">Сонгох</button></div>`;
}
function pickSeat(id){
  const el=document.querySelector(`.seat[data-id="${id}"]`);
  if(el.classList.contains('occ')) return toast('Энэ суудал захиалагдсан','ph-prohibit');
  if(el.classList.contains('off')) return toast(`${cabinMn(state.cabin)} ангиллын суудал сонгоно уу`,'ph-info');
  document.querySelectorAll('.seat.sel').forEach(x=>x.classList.remove('sel'));
  if(state.seat && state.seat.id===id){ state.seat=null; $('#seatPanel').innerHTML=''; haptic(6); return; }
  el.classList.add('sel'); state.seat={ id }; haptic(12);
  $('#seatPanel').innerHTML=seatPanelHTML();
}
function filterSeats(k,silent){
  state.seatFilter = (!silent && state.seatFilter===k) ? null : k; const f=state.seatFilter;
  document.querySelectorAll('.stype').forEach(c=>c.classList.toggle('on',c.dataset.k===f));
  let first=null;
  document.querySelectorAll('.seat').forEach(s=>{ const id=s.dataset.id, match=!f || (f==='window' ? s.dataset.w==='1' : s.dataset.t===f);
    s.classList.toggle('dim',!match); if(match && f && !first && !s.classList.contains('occ') && !s.classList.contains('off')) first=s; });
  if(!silent) haptic(8);
  if(first && !silent){ const sc=$('#screen'); sc.scrollTo({ top: first.getBoundingClientRect().top - sc.getBoundingClientRect().top + sc.scrollTop - 220, behavior:'smooth' }); }
}
function seatPhoto(k){
  const T=(state.ac ? seatTypesFor(k==='business').find(x=>x.k===k) : null) || SEAT_TYPES.find(x=>x.k===k);
  const p=photosOf(k);
  const gallery = p.length>1
    ? `<div class="carousel photo-car">${p.map((src,i)=>`<div class="photo-big c-slide"><img src="${src}" alt="${T.t} ${i+1}" loading="lazy"></div>`).join('')}</div><div class="dots" style="margin:-8px 0 14px">${p.map(()=>'<i></i>').join('')}</div>`
    : `<div class="photo-big">${photoHTML(k)}</div>`;
  modal(`${gallery}<div class="row"><h3>${T.t}</h3><span class="chip info">${T.price}</span></div><p class="s" style="margin-top:4px">${T.d}</p>
    <div class="feat">${T.feats.map(([i,t])=>`<div><i class="ph-duotone ${i}"></i>${t}</div>`).join('')}</div>
    ${$('#fuselage') ? `<button class="btn" style="margin-top:18px" onclick="closeModal();setTimeout(()=>filterSeats('${k}'),250)">Энэ төрлийн суудлуудыг харах</button>` : ''}<button class="btn ghost" onclick="closeModal()">Хаах</button>`);
  initCarousels('#modalRoot');
}
function confirmSeat(){ haptic(14); toast(`Суудал ${state.seat.id} сонгогдлоо`,'ph-seat'); state.view='checkout'; render(); $('#screen').scrollTop=0; }

/* ---------- Price calendar ---------- */
function openCalendar(){ haptic(8); state.calYM=state.search.date.slice(0,7); modal('<div class="spinner" style="margin:50px auto"></div>'); renderCal(); }
async function renderCal(){
  const s=state.search, ym=state.calYM, miles=state.payPref==='miles', box=$('#modalRoot .modal'); if(!box) return;
  const data=await API.getFareCalendar(s.from,s.to,ym); if(!$('#modalRoot .modal')) return;
  const [Y,M]=ym.split('-').map(Number), n=new Date(Y,M,0).getDate(), off=(new Date(Y,M-1,1).getDay()+6)%7, td=today();
  const vals=Object.entries(data).filter(([d])=>d>=td), ps=vals.map(v=>v[1].price), min=Math.min(...ps), max=Math.max(...ps), best=vals.find(v=>v[1].price===min);
  const tier=p=>{ const t=(p-min)/((max-min)||1); return t<.33?'p1':t<.66?'p2':'p3'; };
  let cells=''; for(let i=0;i<off;i++) cells+='<span></span>';
  for(let d=1; d<=n; d++){
    const date=`${ym}-${String(d).padStart(2,'0')}`, v=data[date], past=date<td;
    let cls, small;
    if(past){ cls='na'; small=''; }
    else if(miles){ cls=v.award?'p1':'na'; small=v.award?'✓':'—'; }
    else { cls=tier(v.price); small=(v.price/1e6).toFixed(1)+'М'; }
    const sel=date===s.date, isBest=!miles && best && date===best[0];
    cells+=`<button class="cal-d ${cls} ${sel?'sel':''} ${isBest?'best':''}" ${past||cls==='na'?'disabled':''} onclick="pickDate('${date}')">${d}<small>${small}</small></button>`;
  }
  const prevOk = ym > td.slice(0,7);
  $('#modalRoot .modal').innerHTML = `<div class="row" style="margin-bottom:4px"><h3>Огноо сонгох</h3><span class="chip ${miles?'ok':'info'}">${miles?'Милээр':'Мөнгөөр'}</span></div>
    <p class="s" style="margin-bottom:16px">${AIRPORTS[s.from].city} → ${AIRPORTS[s.to].city} · ${miles?'Шагналын суудалтай өдрүүд':'1 хүний үнэ'}</p>
    ${!miles && best ? `<div class="cal-best" onclick="pickDate('${best[0]}')"><i class="ph-duotone ph-piggy-bank"></i><div style="flex:1">Энэ сарын хамгийн хямд: <b>${mnDate(best[0])}</b><div class="s">${mnt(best[1].price)}</div></div><i class="ph-bold ph-caret-right" style="font-size:16px"></i></div>` : ''}
    <div class="cal-h"><button onclick="calNav(-1)" ${prevOk?'':'disabled style="opacity:.3"'}><i class="ph-bold ph-caret-left"></i></button><b style="font-size:16px">${Y} оны ${M}-р сар</b><button onclick="calNav(1)"><i class="ph-bold ph-caret-right"></i></button></div>
    <div class="cal-wd">${['Да','Мя','Лх','Пү','Ба','Бя','Ня'].map(w=>`<span>${w}</span>`).join('')}</div>
    <div class="cal-g">${cells}</div>
    <div class="cal-leg">${miles?'<span><i style="background:var(--green)"></i>Шагналын суудалтай</span><span><i style="background:var(--line2)"></i>Дүүрсэн</span>':'<span><i style="background:var(--green)"></i>Хямд</span><span><i style="background:var(--sun)"></i>Дунд</span><span><i style="background:var(--red)"></i>Үнэтэй</span>'}</div>`;
}
function calNav(k){ const [Y,M]=state.calYM.split('-').map(Number); state.calYM=iso(new Date(Y,M-1+k,1)).slice(0,7); haptic(6); renderCal(); }
function pickDate(d){ state.search.date=d; haptic(12); closeModal(); setTimeout(render,180); }

/* ---------- Stamps, badges ---------- */
function stampsHTML(){
  return `<div class="stamps">${STAMPS.map((s,i)=>`<div class="stamp ${s.sh||''} ${s.lock?'lock':''}" style="color:${s.col||''};transform:rotate(${s.r||0}deg);animation-delay:${i*90}ms"
    onclick="${s.lock?`toast('${s.c} — удахгүй нээгдэнэ','ph-lock-simple')`:`stampTap(this,'${s.c}','${s.d}')`}"><div class="fl">${s.f}</div><b>${s.c}</b><small>${s.lock?'Нээгдээгүй':s.d}</small></div>`).join('')}</div>`;
}
function stampTap(el,c,d){ el.style.animation='none'; void el.offsetWidth; el.style.animation=''; haptic(14); toast(`${c} · ${d}`,'ph-stamp'); }
function badgesHTML(){
  return `<div class="carousel">${BADGES.map(b=>`<div class="badge c-slide" onclick="${b.e?`confetti({n:90,y:.6});toast('${b.t} 🎉','ph-trophy')`:`haptic(6);toast('${b.t}: ${b.p}% биелсэн','ph-hourglass-medium')`}">
    <div class="md ${b.e?'earned':'locked'}">${b.e?'':`<svg viewBox="0 0 70 70" width="70" height="70"><circle cx="35" cy="35" r="32" fill="none" stroke="var(--line)" stroke-width="4"/><circle cx="35" cy="35" r="32" fill="none" stroke="var(--blue)" stroke-width="4" stroke-linecap="round" stroke-dasharray="201" stroke-dashoffset="${(201-201*b.p/100).toFixed(0)}"/></svg>`}<i class="ph-duotone ${b.ic}"></i></div>
    ${b.t}<small>${b.e?'Авсан ✓':b.p+'%'}</small></div>`).join('')}</div>`;
}
function profileExtras(){
  return `<div class="section"><div class="sh"><h3>Шагнал тэмдэг</h3><span class="s">${BADGES.filter(b=>b.e).length}/${BADGES.length}</span></div>${badgesHTML()}</div>
    <div class="section"><div class="sh"><h3>Паспортын тамга</h3><span class="s">${STAMPS.filter(s=>!s.lock).length} улс</span></div>${stampsHTML()}</div>
    <div class="section"><div class="sh"><h3>Харагдах байдал</h3></div><div class="card">${themeHTML()}</div></div>`;
}

/* ---------- Gift miles ---------- */
function openGift(to){ haptic(8); state.gift={ to:to||FAMILY[0].id, amt:2500 }; renderGift(); }
function renderGift(){
  const g=state.gift, max=Math.max(500,Math.min(20000,DB.member.miles)); if(g.amt>max) g.amt=max;
  const html=`<h3>Миль бэлэглэх</h3><p class="s" style="margin:4px 0 14px">Таны үлдэгдэл: <b style="color:var(--ink)">${fmt(DB.member.miles)}</b> миль</p>
    <div class="rcp">${FAMILY.map(x=>`<button class="${g.to===x.id?'on':''}" onclick="state.gift.to='${x.id}';haptic(6);renderGift()"><div class="avatar" style="background:${x.c}">${x.name[0]}</div>${x.name}</button>`).join('')}
      <button onclick="toast('QR уншуулахад камер шаардлагатай','ph-scan')"><div class="avatar" style="background:var(--ink-50);color:var(--ink);box-shadow:none"><i class="ph-bold ph-scan"></i></div>QR уншуулах</button></div>
    <div class="amt-big"><span id="gAmt">${fmt(g.amt)}</span> <span style="font-size:18px;color:var(--muted);letter-spacing:0">миль</span></div>
    <input type="range" class="range" min="500" max="${max}" step="500" value="${g.amt}" style="--v:${((g.amt-500)/((max-500)||1)*100).toFixed(1)}%" oninput="giftAmt(+this.value,this)">
    <div class="amt-chips">${[1000,2500,5000,10000].filter(v=>v<=max).map(v=>`<button class="${g.amt===v?'on':''}" data-v="${v}" onclick="state.gift.amt=${v};haptic(6);renderGift()">${fmt(v)}</button>`).join('')}</div>
    <button class="btn" style="margin-top:22px" onclick="sendGift(this)"><i class="ph-bold ph-paper-plane-tilt"></i>${FAMILY.find(x=>x.id===g.to)?.name||''}-д илгээх</button>`;
  if($('#modalRoot .modal')) $('#modalRoot .modal').innerHTML=html; else modal(html);
}
function giftAmt(v,el){
  if(v%2500===0 && v!==state.gift.amt) haptic(4);
  state.gift.amt=v; $('#gAmt').textContent=fmt(v);
  el.style.setProperty('--v',((v-500)/((+el.max-500)||1)*100)+'%');
  document.querySelectorAll('.amt-chips button').forEach(b=>b.classList.toggle('on',+b.dataset.v===v));
}
async function sendGift(btn){
  const g=state.gift, to=FAMILY.find(x=>x.id===g.to); btn.disabled=true;
  try{ await API.transferMiles(g.to,g.amt); closeModal(); setTimeout(()=>{ confetti(); toast(`${to.name}-д ${fmt(g.amt)} миль илгээлээ`,'ph-gift'); render(); },250); }
  catch(e){ btn.disabled=false; toast(e.message,'ph-warning-circle'); }
}
function myQR(){
  const m=DB.member;
  modal(`<div style="text-align:center"><div class="avatar xl" style="margin-bottom:10px">${m.name[0]}</div><h3>${m.name}</h3><p class="s" style="margin:4px 0 20px">${m.id}</p></div>
    ${qrGrid('gift-'+m.id)}<p class="s" style="text-align:center;margin-top:16px">Энэ кодыг уншуулж танд миль бэлэглэх боломжтой</p>
    <button class="btn ghost" style="margin-top:18px" onclick="closeModal()">Хаах</button>`);
}

/* ---------- Swipe-to-check-in ---------- */
function initSlide(){
  const sl=document.getElementById('ciSlide'); if(!sl) return;
  const knob=sl.querySelector('.knob'), txt=sl.querySelector('.sl-t'), chev=sl.querySelector('.sl-c');
  let x0=null, dx=0, max=0, buzz=false;
  const reset=()=>{ knob.style.transform=''; txt.style.opacity=''; chev.style.opacity=''; sl.style.setProperty('--k',0); };
  knob.addEventListener('pointerdown',e=>{ e.preventDefault(); x0=e.clientX; dx=0; max=sl.clientWidth-knob.offsetWidth-12; sl.classList.add('drag'); haptic(5); });
  sl.addEventListener('pointerdown',e=>{ if(e.target.closest('.knob')) return; sl.classList.remove('hint'); void sl.offsetWidth; sl.classList.add('hint'); toast('Баруун тийш шударна уу','ph-hand-swipe-right'); });
  const move=e=>{ if(x0==null) return; if(!sl.isConnected) return cleanup();
    dx=Math.max(0,Math.min(max,e.clientX-x0)); const k=dx/max;
    knob.style.transform=`translateX(${dx}px)`; txt.style.opacity=Math.max(0,1-k*1.4); chev.style.opacity=.4*(1-k); sl.style.setProperty('--k',k.toFixed(3));
    if(k>.85 && !buzz){ haptic(14); buzz=true; } if(k<.8) buzz=false; };
  const up=()=>{ if(x0==null) return; x0=null; sl.classList.remove('drag');
    if(max && dx>=max*.85){ knob.style.transform=`translateX(${max}px)`; sl.style.setProperty('--k',1); sl.classList.add('ok'); knob.innerHTML='<i class="ph-bold ph-check"></i>';
      txt.style.opacity=0; cleanup(); setTimeout(()=>doCheckin(sl.dataset.pnr),420); }
    else reset(); };
  const cleanup=()=>{ window.removeEventListener('pointermove',move); window.removeEventListener('pointerup',up); window.removeEventListener('pointercancel',up); };
  window.addEventListener('pointermove',move); window.addEventListener('pointerup',up); window.addEventListener('pointercancel',up);
}
