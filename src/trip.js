
/* =====================================================================
   7. ОЛОН ЗОРЧИГЧ, ХОЁР ЧИГЛЭЛ
   ===================================================================== */
const FAM_EN = {
  'BS 2233 4455': { first:'SARAA',    last:'DORJ',       dob:'1992-03-08', doc:'E2211093' },
  'BS 3344 5566': { first:'TEMUULEN', last:'BAT-ERDENE', dob:'2014-09-21', doc:'E3398120' },
  'BS 4455 6677': { first:'NOMIN',    last:'BAT-ERDENE', dob:'2017-01-30', doc:'E4410775' },
};
const PAX_COLORS = ['linear-gradient(135deg,#FFD66B,#FF8A3D)','linear-gradient(135deg,#F9A8D4,#DB2777)','linear-gradient(135deg,#7DD3FC,#2563EB)','linear-gradient(135deg,#86EFAC,#16A34A)'];
const isRound = () => state.search.trip==='round';
const cap = s => s ? s[0]+s.slice(1).toLowerCase() : '';
const paxDone = p => !!(p && p.first && p.last && p.dob && p.doc);
function legQ(leg){ const s=state.search; return leg ? { from:s.to, to:s.from, date:s.ret, pax:s.pax, cabin:s.cabin } : { from:s.from, to:s.to, date:s.date, pax:s.pax, cabin:s.cabin }; }
function ensurePax(){
  const n=state.search.pax, m=DB.member, prev=state.paxList||[];
  state.paxList = Array.from({length:n}, (_,i)=> prev[i] || (i===0 ? { first:m.nameEn.split(' ')[0], last:m.nameEn.split(' ')[1]||'', dob:'1990-05-14', doc:'E1234821', bs:m.id, member:true } : null));
  return state.paxList;
}
function paxName(i){ const p=ensurePax()[i]; return p ? cap(p.first) : `Зорчигч ${i+1}`; }
function seatsOf(leg){ state.seats=state.seats||[[],[]]; return state.seats[leg] || (state.seats[leg]=[]); }
function legroomCount(){ return (state.legs||[]).reduce((t,L,k)=>{ state.ac=acFor(L.f); return t+seatsOf(k).filter(id=>id && seatTypeOf(id)==='legroom').length; },0); }

/* ---------- Зорчигчийн мэдээлэл ---------- */
function paxRowHTML(p,i){
  return `<div class="mrow" onclick="openPax(${i})"><div class="avatar" style="width:40px;height:40px;font-size:15px;box-shadow:none;background:${PAX_COLORS.at(i)}">${p?p.first[0]:i+1}</div>
    <span>${p?`${p.first} ${p.last}`:`Зорчигч ${i+1}`}<div class="s" style="font-weight:600">${p ? (p.member?`Та · Blue Sky ${p.bs}`:`Паспорт ${p.doc}${p.bs?' · '+p.bs:''}`) : 'Паспортын мэдээлэл оруулна уу'}</div></span>
    ${paxDone(p)?'<i class="ph-fill ph-check-circle" style="color:var(--green);font-size:21px"></i>':'<span class="chip" style="background:var(--orange-50);color:var(--orange)">Дутуу</span>'}<i class="ph-bold ph-caret-right car"></i></div>`;
}
function openPax(i){
  const p=ensurePax()[i]||{};
  const used=ensurePax().filter(Boolean).map(x=>x.bs);
  const fam = !p.member ? `<label class="lbl">Гэр бүлээс сонгох</label><div class="rcp" style="margin-bottom:10px">${FAMILY.map(x=>`<button data-id="${x.id}" class="${p.bs===x.id?'on':''}" ${used.includes(x.id)&&p.bs!==x.id?'disabled style="opacity:.35"':''} onclick="fillFam('${x.id}')"><div class="avatar" style="background:${x.c}">${x.name[0]}</div>${x.name}</button>`).join('')}</div>` : '';
  modal(`<h3>Зорчигч ${i+1}${p.member?' · Та':''}</h3><p class="s" style="margin:4px 0 16px">Паспорт дээрхтэй яг адил латин үсгээр бичнэ үү</p>${fam}
    <div class="grid2" style="margin-top:0"><div><label class="lbl">Нэр</label><input class="inp" id="pxF" value="${p.first||''}" placeholder="BOLD" autocapitalize="characters"></div><div><label class="lbl">Овог</label><input class="inp" id="pxL" value="${p.last||''}" placeholder="DORJ" autocapitalize="characters"></div></div>
    <label class="lbl" style="margin-top:12px">Төрсөн огноо</label><input class="inp" id="pxD" type="date" value="${p.dob||''}">
    <label class="lbl" style="margin-top:12px">Паспортын дугаар</label><input class="inp" id="pxP" value="${p.doc||''}" placeholder="E1234567" autocapitalize="characters">
    <label class="lbl" style="margin-top:12px">Blue Sky дугаар (заавал биш)</label><input class="inp" id="pxB" value="${p.bs||''}" placeholder="BS 0000 0000">
    <button class="btn" style="margin-top:20px" onclick="savePax(${i})"><i class="ph-bold ph-check"></i>Хадгалах</button><button class="btn ghost" onclick="closeModal()">Болих</button>`);
}
function fillFam(id){
  const f=FAMILY.find(x=>x.id===id), e=FAM_EN[id];
  $('#pxF').value=e.first; $('#pxL').value=e.last; $('#pxD').value=e.dob; $('#pxP').value=e.doc; $('#pxB').value=f.id; haptic(8);
  document.querySelectorAll('#modalRoot .rcp button').forEach(b=>b.classList.toggle('on', b.dataset.id===id));
}
function savePax(i){
  const v=k=>$(k).value.trim(), was=ensurePax()[i];
  const p={ first:v('#pxF').toUpperCase(), last:v('#pxL').toUpperCase(), dob:v('#pxD'), doc:v('#pxP').toUpperCase(), bs:v('#pxB'), member:!!(was&&was.member) };
  if(!paxDone(p)) return toast('Нэр, овог, төрсөн огноо, паспорт шаардлагатай','ph-warning-circle');
  state.paxList[i]=p; haptic(12); closeModal();
  setTimeout(async()=>{ const sc=$('#screen').scrollTop; await render(); $('#screen').scrollTop=sc; },200);
}

/* ---------- Олон зорчигчийн суудал ---------- */
function seatMark(id){ const arr=seatsOf(state.seatLeg||0), p=arr.indexOf(id); return p<0 ? '' : p===(state.seatPax||0) ? 'sel' : 'mine'; }
function paxBarHTML(){
  const pax=ensurePax(); if(pax.length<2) return '';
  const arr=seatsOf(state.seatLeg||0);
  return `<div class="paxbar" id="paxbar">${pax.map((p,i)=>`<button class="pchip ${i===(state.seatPax||0)?'on':''}" onclick="setSeatPax(${i})"><span class="avatar" style="background:${PAX_COLORS.at(i)}">${i+1}</span>${paxName(i)}<span class="st">${arr[i]||'—'}</span></button>`).join('')}</div>`;
}
function seatLegTabs(){
  if(!isRound() || !state.legs || !state.legs[1]) return '';
  return `<div class="tseg" style="margin-top:12px">${[0,1].map(k=>{ const L=state.legs[k]; return `<button class="${k===(state.seatLeg||0)?'on':''}" onclick="state.seatLeg=${k};state.seatPax=0;render()"><i class="ph-bold ${k?'ph-airplane-landing':'ph-airplane-takeoff'}"></i>${k?'Буцах':'Явах'} · ${L.f.from}→${L.f.to}</button>`; }).join('')}</div>`;
}
function setSeatPax(i){ state.seatPax=i; haptic(6); refreshSeatMarks(); }
function refreshSeatMarks(){
  const arr=seatsOf(state.seatLeg||0), P=state.seatPax||0, multi=state.search.pax>1;
  document.querySelectorAll('#fuselage .seat').forEach(el=>{
    const id=el.dataset.id, p=arr.indexOf(id), sl=el.querySelector('.sl');
    el.classList.toggle('sel', p>=0 && p===P); el.classList.toggle('mine', p>=0 && p!==P);
    if(sl) sl.textContent = (p>=0 && multi) ? String(p+1) : id.replace(/^\d+/,'');
  });
  const bar=$('#paxbar'); if(bar) bar.outerHTML=paxBarHTML();
  const pn=$('#seatPanel'); if(pn) pn.innerHTML=seatPanelHTML();
}
function seatPanelHTML(){
  const L=state.seatLeg||0, P=state.seatPax||0, arr=seatsOf(L), pax=ensurePax(), id=arr[P], multi=pax.length>1;
  const allSet=pax.every((_,i)=>arr[i]), nextLeg=isRound() && L===0 && state.legs && state.legs[1];
  const btn = (multi && !allSet && id) ? 'Дараах' : nextLeg ? 'Буцах нислэг' : 'Болсон';
  if(!id && !arr.some(Boolean)) return '';
  if(!id) return `<div class="seat-panel"><div class="tile blue" style="width:74px;height:74px;border-radius:18px;font-size:32px"><i class="ph-duotone ph-seat"></i></div>
    <div style="flex:1;min-width:0"><b style="font-size:16px">${paxName(P)}</b><div class="s">Суудлаа сонгоно уу</div></div><button class="btn" onclick="confirmSeat()">${btn}</button></div>`;
  const t=seatTypeOf(id), T=SEAT_TYPES.find(x=>x.k===t), price = t==='legroom' ? '3,000 миль' : t==='business' ? 'Багтсан' : 'Үнэгүй';
  const ph = seatPos(id)==='Цонх' && t==='standard' ? 'window' : t;
  return `<div class="seat-panel"><div class="thumb" onclick="seatPhoto('${ph}')">${photoHTML(ph)}<span class="zoom"><i class="ph-bold ph-magnifying-glass-plus"></i></span></div>
    <div style="flex:1;min-width:0"><b style="font-size:18px">${id}</b><div class="s">${multi?paxName(P)+' · ':''}${seatPos(id)} · ${T.t}</div><div style="font-weight:800;font-size:13px;margin-top:3px;color:var(--blue)">${price}</div></div>
    <button class="btn" onclick="confirmSeat()">${btn}</button></div>`;
}
function pickSeat(id){
  const el=document.querySelector(`.seat[data-id="${id}"]`);
  if(el.classList.contains('occ')) return toast('Энэ суудал захиалагдсан','ph-prohibit');
  if(el.classList.contains('off')) return toast(`${cabinMn(state.cabin)} ангиллын суудал сонгоно уу`,'ph-info');
  const L=state.seatLeg||0, P=state.seatPax||0, arr=seatsOf(L), owner=arr.indexOf(id);
  if(owner===P){ arr[P]=undefined; haptic(6); }
  else if(owner>=0){ state.seatPax=owner; haptic(6); }
  else {
    arr[P]=id; haptic(12);
    const next=ensurePax().findIndex((_,i)=>!arr[i]);
    if(next>=0) setTimeout(()=>{ state.seatPax=next; refreshSeatMarks(); },420);
  }
  refreshSeatMarks();
}
function confirmSeat(){
  const L=state.seatLeg||0, arr=seatsOf(L), pax=ensurePax(), next=pax.findIndex((_,i)=>!arr[i]);
  if(pax.length>1 && next>=0 && arr[state.seatPax||0]){ state.seatPax=next; haptic(8); return refreshSeatMarks(); }
  haptic(14);
  if(isRound() && L===0 && state.legs && state.legs[1]){ state.seatLeg=1; state.seatPax=0; toast('Одоо буцах нислэгийн суудал','ph-airplane-landing'); render(); $('#screen').scrollTop=0; return; }
  toast(`${arr.filter(Boolean).length} суудал сонгогдлоо`,'ph-seat'); state.view='checkout'; render(); $('#screen').scrollTop=0;
}
function seatRowHTML(){
  const legs=state.legs||[], n=state.search.pax;
  return `<div class="section"><div class="sh"><h3>Суудал</h3><span class="s">${AIRCRAFT[acFor(legs[0].f)].name}</span></div><div class="card list">${legs.map((L,k)=>{ const arr=seatsOf(k).filter(Boolean);
    return `<div class="mrow" onclick="state.seatLeg=${k};state.seatPax=0;state.view='seats';render();$('#screen').scrollTop=0"><div class="tile sm ${arr.length?'blue':'ink'}"><i class="ph-duotone ph-seat"></i></div>
      <span>${legs.length>1?(k?'Буцах':'Явах')+' · ':''}${L.f.from} → ${L.f.to}<div class="s" style="font-weight:600">${arr.length?arr.join(', '):'Зургаар нь харж сонгоно уу'}</div></span><small>${arr.length}/${n}</small><i class="ph-bold ph-caret-right car"></i></div>`; }).join('')}</div></div>`;
}
function seatFeeRow(){ const n=legroomCount(); return n ? `<div class="row"><span>Хөлийн зай ихтэй суудал × ${n}</span><b>${fmt(3000*n)} миль</b></div>` : ''; }
