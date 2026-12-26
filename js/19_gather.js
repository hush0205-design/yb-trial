'use strict';
// ───────── 조사단 꾸리기 — '딸깍'에서 과정으로 (발굴 설계 '조사단 꾸리기' ①②④, 10/7 선생님 · 10/8 만듦) ─────────
// ① 채비는 물건이 있는 자리에서 보퉁이에 넣음: 등잔 → 등롱(기름 2전) / 붓걸이 → 종이와 붓(2전) / 책장 위 지도 / 별채 다탁 → 마른 찬(오정림이 있으면 공짜, 전엔 보퉁이에서 장에서 사 옴 3전).
//    한서진이 자리에 있으면 일어나 가져다 담음(심부름 엔진, 손에 든 것이 보임). 없으면 가주가 바로 넣음. 보퉁이는 채운 만큼 불룩해짐(0 / 1~2 / 3~4).
// ② 보퉁이에 처음 무엇이 들어가면 반장(한서진, 없으면 오정림)이 의논 쪽지 — 쪽지 문장 속 이름을 눌러 고름(먹점 ●, 둘). 겁이 4단계 넘는 사람은 "오늘은 두는 게 좋겠습니다". 다른 반장 자리에서 "네가 가라".
// ④ 둘이 정해지면 셋이 대문 앞에 모여 섬(반장이 보퉁이를 멤). 가주가 대문을 눌러 '열어 준다' → 떠남. 밤이면 "해 뜨면 열어 주겠다"(7시에 저절로). '보낸다' 단추 없음.
// 채비가 하는 일(여울): 마른 찬 없음 → 반나절 만에 돌아옴(시간 절반) / 종이와 붓 없음 → 젖은 장을 못 가져옴 / 지도 없음 → 반은 여울을 못 찾고 허탕 (등롱은 바위·굴부터) / 지도는 보낸 동안 서고에서 못 봄.
// 떠난 뒤(1시간·대문 앞 한 명씩·유물)는 19_dig 그대로. 시험용 digQuickSend()는 이 과정을 건너뜀.
S.pack = S.pack || {};                                              // { lamp:'in'|'carry', food, paper, map }
const PACK = {
  lamp:  { name:'등롱(기름)', cost:20, from:'등잔', model:'lantern' },
  food:  { name:'마른 찬',   cost:30, from:'별채 다탁', model:'foodWrap' },
  paper: { name:'종이와 붓', cost:20, from:'붓걸이', model:'paperRoll' },
  map:   { name:'지도',      cost:0,  from:'책장', model:'mapFold' },
};
const PACK_STAND = [33, 18];   // 11/7: 보퉁이를 서고 문 곁(한서진 갓에 가려짐)에서 오른쪽 앞 구석으로                                        // 서고 뒷문 곁 보퉁이 앞에 서는 자리
M.lantern  = model(5,5,8,(x,y,z)=> z === 0 || z === 7 ? '#4a3020' : (x === 2 && y === 2) ? '#e8a040' : ((x === 0 || x === 4 || y === 0 || y === 4) && (x + y) % 2 ? '#e8dcc0' : null));
M.foodWrap = model(6,5,3,(x,y,z)=> z === 2 ? ((x === 2 || x === 3) && y === 2 ? '#8a7a5a' : null) : ((x + y + z) % 3 ? '#bfb08c' : '#cfc2a3'));
M.paperRoll = model(7,3,3,(x,y,z)=> (x === 0 || x === 6) ? '#cfc2a3' : (z === 1 && y === 1) ? null : '#e2d6b8');
M.bundleFlat = model(8,8,1,(x,y)=> Math.hypot(x-3.5, y-3.5) <= 3.8 ? ((x + y) % 3 ? '#cfc2a3' : '#bfb08c') : null);
M.bundleFull = model(9,9,7,(x,y,z)=>{ const r = Math.hypot(x-4, y-4); if (z === 6) return r <= 1.3 ? '#8a7a5a' : null; if (z === 5) return r <= 2.6 ? '#d8cdb0' : null; return r <= 4.3 - z*0.35 ? ((x + y + z) % 3 ? '#cfc2a3' : '#bfb08c') : null; });
const packCount = () => Object.keys(PACK).filter(id => S.pack[id] === 'in').length;
const packAll = () => Object.keys(PACK).filter(id => S.pack[id]).length;
const pickWaiting = () => !!S.dig.talked && !S.dig.gather && !digOn() && packCount() > 0 && ((!(S.dig.pick && S.dig.pick.workers) && ((S.dig.pick && S.dig.pick.hands) || []).filter(k => digHands().includes(k)).length < handsN()) || !(S.dig.pick && S.dig.pick.ok));   // 반장 쪽지에서 이름을 다 짚기 전
const canPack = () => !!S.goRead && !digOn();
const sjFree = () => !!S.rArrived && !isNight() && !nightVisiting() && Date.now() - S.rArrived > T_PUSH && !S.errs.sj;
const ojrHere = () => working('ojr') && !!S.potPut;
{ const dp = OBJ.find(o => o.id === 'digPack'); dp.m = () => { const n = packAll(); return n === 0 || digOn() || S.dig.gather ? 'bundleFlat' : n <= 2 ? 'bundle' : 'bundleFull'; };   /* 조사단이 메고 나가면 펴 둔 빈 천만 남음(11/7 — 보퉁이가 사라진 줄 알던 것) */ dp.glow = () => (!S.dig.n && !packAll()) || pickWaiting() || ((S.wD || 0) >= wetEnd() && !S.dig.went.cave); }   // pickWaiting: 쪽지를 닫아도 이름을 다 짚기 전엔 빛남(11/7 시험자 제보)   // 젖은 장을 다 읽으면(「다음 물때에 굴까지」) 굴에 가 볼 때까지 다시 빛남 ✳ 11/2

// ── ① 채비 넣기 ──
function packPut(id){
  if (S.pack[id] || !canPack()) return;
  if (id === 'map' && typeof destChoose === 'function' && destChoose()) return;   // 지도를 넣을 땐 먼저 어디로 갈지 짚음(19_deep)
  const P = PACK[id], free = id === 'food' && ojrHere(), cost = free ? 0 : P.cost;
  if (cost && (S.money || 0) < cost){ openOv(`<h3>${P.name}</h3>엽전이 모자란다. ${fmtM(cost)}이 든다.`); return; }
  if (cost){ S.money -= cost; ledger(`채비 — ${P.name} −${fmtM(cost)}`); sCoin(); }
  if (id === 'map') S.mapWasAt = S.loc.map;
  if (sjFree() && (id !== 'food' || free)){ S.pack[id] = 'carry'; packErrand(id); }
  else { S.pack[id] = 'in'; if (id === 'map') S.loc.map = 'pack'; packFirstNote(); }
  if (typeof tlog === 'function') tlog('채비: ' + P.name); save(); ov.classList.add('hidden'); sPlace();
}
function packErrand(id){
  const side = homeSide('sj'), m = PACK[id].model, steps = [{ k:'up', sc:'seogo' }];
  let cur = side;
  const go = (sc, pts, carry) => { steps.push(...walkPts(sc, [cur, ...pts], carry)); cur = pts[pts.length - 1]; };
  if (id === 'food'){
    go('seogo', [[side[0], SGC], [SG_HUB[0], SGC], SG_HUB, SG_IN, SG_DOOR]); cur = LAB_DOOR;
    go('lab', [[LAB_DOOR[0], LC], TEA_STAND]); steps.push(waitAt('lab', TEA_STAND, [0.8, -0.6], 900, 'packTake', id));
    go('lab', [[LAB_DOOR[0], LC], LAB_DOOR], m); cur = SG_DOOR;
    go('seogo', [SG_IN, SG_HUB, [SG_HUB[0], SGC], [PACK_STAND[0], SGC], PACK_STAND], m);
  } else {
    const L = OBJ.find(o => o.id === 'lamp'), src = id === 'lamp' ? [L.x + 4, L.y + 6] : id === 'paper' ? [2.5, -13] : (S.loc.map === 'shelf' ? [-22, -9.5] : S.loc.map === 'desk' ? [-6, -6] : side);
    go('seogo', [[side[0], SGC], [src[0], SGC], src]); steps.push(waitAt('seogo', src, [0, -1], 900, 'packTake', id));
    go('seogo', [[src[0], SGC], [PACK_STAND[0], SGC], PACK_STAND], m);
  }
  steps.push(waitAt('seogo', PACK_STAND, [0.3, -0.95], 700, 'packIn', id, m));
  go('seogo', [[PACK_STAND[0], SGC], [side[0], SGC], side]);
  steps.push({ k:'down', sc:'seogo' });
  S.errs.sj = { t0: Date.now(), steps };
}
Object.assign(ERR_ACT, {
  packTake(id){ if (id === 'map') S.loc.map = 'pack'; if (S.scene === (id === 'food' ? 'lab' : 'seogo')) noise(0.12, 700, 0.04); },
  packIn(id){ S.pack[id] = 'in'; if (S.scene === 'seogo') sPlace(); packFirstNote(); },
});
// 물건 자리의 창에 '보퉁이에 넣는다' 단추를 덧붙임
function packBtn(id){
  if (!canPack() || S.pack[id]) return;
  const P = PACK[id], free = id === 'food' && ojrHere(), cost = free ? 0 : P.cost;
  const c = ovBody.querySelector('.close'); if (!c) return;
  c.insertAdjacentHTML('beforebegin', `<div style="text-align:center;margin-top:12px"><button class="btn rec" id="bPack" style="color:var(--ink);border-color:#00000066">${{ lamp:'등롱에 기름을 담아 보퉁이에 넣는다', food:'마른 찬을 싸서 보퉁이에 넣는다', paper:'종이와 붓을 보퉁이에 넣는다', map:'지도를 보퉁이에 넣는다' }[id]}${cost ? ' — ' + fmtM(cost) : ''}</button></div>`
    + (id === 'map' ? '<div style="font-size:12px;opacity:.55;text-align:center;margin-top:4px">보낸 동안은 서고에서 지도를 볼 수 없다.</div>' : ''));
  document.getElementById('bPack').addEventListener('click', ev => { ev.stopPropagation(); packPut(id); });
}
{ const si0 = showItem; showItem = function(id){ si0(id); if (id === 'lamp') packBtn('lamp'); if (id === 'brush') packBtn('paper'); }; }
{ const sp0 = showPlace; showPlace = function(id){ sp0(id); if (id === 'map') packBtn('map'); }; }
{ const dt = LAB_OBJ.find(o => o.id === 'dtak'), c0 = dt.click; dt.click = () => { c0(); if (ojrHere()) packBtn('food'); }; }
{ const tp = LAB_OBJ.find(o => o.id === 'labTeapot'), c0 = tp.click; tp.click = () => { c0(); if (ojrHere()) packBtn('food'); }; }

// ── 보퉁이 창 ──
function showDigPack(force){
  if (!force && pickWaiting() && digLeadDefault()){ openOv(digTalkHtml() + '<div class="rec" id="bPackList" style="text-align:center;font-size:13px;opacity:.75;margin-top:8px">채비를 본다</div>'); document.getElementById('bPackList').addEventListener('click', ev => { ev.stopPropagation(); showDigPack(true); }); return; }   // 이름을 짚기 전이면 쪽지부터(11/7)
  if (S.dig.gather){ openOv('<h3>보퉁이</h3>펴 두었던 무명천만 남았다. 보퉁이는 ' + josa(digName(S.dig.gather.lead), '이', '가') + ' 메고 대문 앞에 나가 있다.<br>' + (isNight() ? '해 뜨면 대문을 열어 주기로 했다.' : '대문을 열어 주어야 떠난다.')); return; }
  if (digOn()){ openOv(`<h3>보퉁이</h3>조사단이 ${digWhere()}에 가 있다. 돌아올 때까지 기다린다.`); return; }
  const n = packCount(), rows = Object.keys(PACK).map(id => { const st = S.pack[id];
    return `<div class="brow" style="cursor:default"><span class="bt">${PACK[id].name}</span><span class="bn" style="font-size:12px;opacity:.7">${st === 'in' ? '들어 있다' : st === 'carry' ? '한서진이 가져오는 중' : (id === 'food' && !ojrHere() ? '<span class="rec" id="bFoodBuy" style="opacity:.9">장터에서 사 온다 — ' + fmtM(PACK.food.cost) + '</span>' : PACK[id].from + '에서 넣는다')}</span></div>`; }).join('');
  const pk = S.dig.pick || {}, lead = pk.lead || digLeadDefault(), hands = (pk.hands || []).filter(k => working(k));
  const who = n || packAll() ? `<div class="bsec">함께 갈 사람</div><div style="font-size:14px">반장: ${lead ? digName(lead) : '자리에 있는 반장이 없다'}${pk.workers ? ` · 행랑채 일꾼 ${NUMW[handsN()]}` : hands.length ? ' · ' + hands.map(digName).join(' · ') : ''}</div>`
    + (!pk.workers && hands.length < handsN() ? '<div style="font-size:12px;opacity:.6;margin-top:4px">반장의 쪽지에서 이름을 짚어야 한다.</div>' : `<div style="font-size:12px;opacity:.6;margin-top:4px">${NUMW[handsN()]}이 정해졌다. 곧 대문 앞에 모인다.</div>`)
    + (lead ? '<div class="rec" id="bTalk" style="text-align:center;font-size:13px;opacity:.75;margin-top:8px">반장의 쪽지를 본다</div>' : '') : '';
  openOv(`<h3>바닷가에 갈 채비</h3>${n || packAll() ? `보퉁이에 ${KCNT(n)} 가지가 들어 있다.` : '빈 보퉁이. 한서진이 무명천을 펴 두었다.<br>넣을 것은 그 물건이 있는 자리에서 넣는다.'}${S.dig.n ? ` 지금까지 ${S.dig.n}번 다녀왔다.` : ''}<div class="bsec">채비</div>${rows}${who}`
    + '<div style="font-size:12px;opacity:.55;margin-top:10px">마른 찬이 없으면 반나절 만에 돌아온다. 종이와 붓이 없으면 글이 있는 것을 못 가져온다. 지도가 없으면 여울을 못 찾을 수 있다.</div>');
  const fb = document.getElementById('bFoodBuy'); if (fb) fb.addEventListener('click', ev => { ev.stopPropagation(); packPut('food'); });
  const bt = document.getElementById('bTalk'); if (bt) bt.addEventListener('click', ev => { ev.stopPropagation(); openOv(digTalkHtml()); });
}

// ── ② 반장의 의논 쪽지 ──
const handsN = () => typeof nextDest === 'function' && DEST[nextDest(S.pack)].k >= DEST.cave.k ? K.caveHands : K.digHands;   // 데려갈 일반 연구원 수(굴은 셋 — 발굴 설계 ④)
const NUMW = ['', '하나', '둘', '셋', '넷', '다섯'];
const digAlso = (pk, lead) => typeof DEST !== 'undefined' && DEST[nextDest(S.pack)].both && !pk.workers ? digLeader().filter(k => k !== lead) : [];   // 계단·문(19_layer): 글을 아는 다른 반장도 함께
const digLeadDefault = () => (!!S.rArrived && !isNight() && !nightVisiting() && Date.now() - S.rArrived > T_PUSH) ? 'sj' : (working('ojr') ? 'ojr' : null);   // 쪽지를 쓸 반장(심부름 중이어도)
const gname = k => k === 'sj' ? '서진' : k === 'ojr' ? '정림' : DEF(k).name.slice(1);
function digClause(k){
  const f = fearOf(k), P = DEF(k), nm = gname(k);
  if (f >= FEAR_AT[4]) return josa(nm, '은', '는') + ' 오늘은 두는 게 좋겠습니다.';
  if (P.lines && P.lines[0].includes('갈두포')) return josa(nm, '은', '는') + ' 물가 사람이라 물을 압니다.';
  if (f < FEAR_AT[2]) return josa(nm, '은', '는') + ' 겁이 없습니다. 깊이 들어갈 것입니다.';
  if (P.sec && P.sec >= 6) return josa(nm, '은', '는') + ' 꼼꼼하나 겁이 조금 있습니다.';
  return josa(nm, '은', '는') + ' 손이 빠릅니다. 물가는 처음입니다.';
}
function packFirstNote(){
  if (S.dig.talked || packCount() < 1) return;
  const lead = digLeadDefault(); if (!lead) return;
  S.dig.talked = true; S.dig.pick = S.dig.pick || { lead, hands: [] };
  S.dig.pick.hands = [];                                              // 먹점은 가주가 직접 — 반장은 말로만 추천
  pushNote(digTalkHtml()); save();
}
function digTalkHtml(){
  const pk = S.dig.pick || { hands: [] }, lead = pk.lead || digLeadDefault(), H = digHands();
  const cand = H.map(k => { const f = fearOf(k), on = pk.hands.includes(k), no = f >= FEAR_AT[4];
    return `<span class="dpk${no ? ' no' : ''}" data-k="${k}" style="${no ? 'opacity:.6' : 'border-bottom:1px dotted #00000066;cursor:pointer'}">${on ? '●' : ''}${digClause(k)}</span>`; });
  const rec = H.filter(k => fearOf(k) < FEAR_AT[4]).sort((a, b) => fearOf(a) - fearOf(b)).slice(0, handsN()), picked = pk.workers ? handsN() : pk.hands.filter(k => H.includes(k)).length;
  if (workersOk()) cand.push(`<span class="dpk" data-k="__w" style="border-bottom:1px dotted #00000066;cursor:pointer">${pk.workers ? '●' : ''}아니면 행랑채 일꾼 ${NUMW[handsN()]}을 데려가겠습니다. 별채 사람들은 읽던 것을 그대로 읽고요. 다만 일꾼은 글을 모릅니다.</span>`);   // 11/7 선생님: 연구원 대신 일꾼을 보냄
  const lines = ['가주께.', '보퉁이를 꾸리시는 걸 보았습니다.', H.length ? '누구를 데려갈까요.' : '별채에 데려갈 사람이 없습니다.', ...cand,
    !pk.workers && rec.length === handsN() && picked < handsN() ? (handsN() === 2 ? `제 생각엔 ${gname(rec[0])}${/[가-힣]/.test(gname(rec[0]).slice(-1)) && (gname(rec[0]).charCodeAt(gname(rec[0]).length - 1) - 0xAC00) % 28 ? '과' : '와'} ${gname(rec[1])}입니다.` : `제 생각엔 ${rec.map(gname).join(', ')}입니다. ${DEST[nextDest(S.pack)].n}은 깊어 손이 하나 더 있어야 합니다.`) : '',
    digAlso(pk, lead).length ? `이번엔 ${gname(digAlso(pk, lead)[0])} 씨도 함께 가야 합니다. 글을 아는 이가 둘은 있어야 합니다.` : '',
    H.length ? `이름을 짚어 주십시오. ${NUMW[handsN()]}이면 됩니다.` : '', picked >= handsN() ? (pk.ok ? '그럼 대문 앞에 모이겠습니다.' : '이대로면 짚은 대로 꾸리겠습니다.') : ''].filter(Boolean);
  return '<h3>쪽지</h3>' + vlet(lines, (lead === 'ojr' ? '오정림' : '한서진') + ' 올림.', 'min(56vh,400px)')
    + (picked >= handsN() && !pk.ok ? '<div style="text-align:center;margin-top:12px"><button class="btn rec" id="bPickOk" style="color:var(--ink);border-color:#00000066">그렇게 하라</button></div>' : '');   // 폰에서 읽다가 잘못 짚어 저절로 떠나던 것(11/7 시험자 제보) — 누르기 전엔 모이지 않음
}
ovBody.addEventListener('click', e => {                               // '그렇게 하라'
  if (!e.target.closest('#bPickOk')) return; e.stopPropagation(); if (!S.dig.pick) return;
  S.dig.pick.ok = true; save(); openOv(digTalkHtml()); noise(0.08, 900, 0.04);
});
ovBody.addEventListener('click', e => {                               // 쪽지 속 이름을 누르면 먹점
  const el = e.target.closest('.dpk'); if (!el || el.classList.contains('no')) return;
  e.stopPropagation(); if (digOn()) return;
  const k = el.dataset.k; S.dig.pick = S.dig.pick || { lead: digLeadDefault(), hands: [] };
  S.dig.pick.ok = false;
  if (k === '__w'){ S.dig.pick.workers = !S.dig.pick.workers; S.dig.pick.hands = []; save(); openOv(digTalkHtml()); noise(0.08, 900, 0.04); return; }
  S.dig.pick.workers = false;
  if (S.dig.pick.hands.includes(k)) S.dig.pick.hands = S.dig.pick.hands.filter(x => x !== k);
  else if (S.dig.pick.hands.length < handsN()) S.dig.pick.hands.push(k);
  else S.dig.pick.hands = [...S.dig.pick.hands.slice(1 - handsN()), k];
  save(); openOv(digTalkHtml()); noise(0.08, 900, 0.04);
});
// 다른 반장 자리에서 "네가 가라"
function leadBtn(k){
  if (!canPack() || !packAll() || !S.dig.pick || S.dig.pick.lead === k || !digLeader().includes(k)) return;
  const c = ovBody.querySelector('.close'); if (!c) return;
  c.insertAdjacentHTML('beforebegin', `<div style="text-align:center;margin-top:12px"><button class="btn rec" id="bLead" style="color:var(--ink);border-color:#00000066">${DEST[nextDest(S.pack)].n}에는 네가 가라</button></div>`);
  document.getElementById('bLead').addEventListener('click', ev => { ev.stopPropagation(); S.dig.pick.lead = k; save(); ov.classList.add('hidden'); sPlace(); });
}
{ const ss = showStaff; showStaff = function(k){ const er = k && S.errs[k]; if (er && er.gather) return openOv(`<h3>${digName(k)}</h3>대문 앞에 모여 있다. 떠나기를 기다린다.`); ss(k); if (k === 'ojr') leadBtn('ojr'); }; }
{ const sr = showResearcher; showResearcher = function(){ const er = S.errs.sj; if (er && er.gather) return openOv('<h3>연구원의 자리</h3>비어 있다. 한서진은 보퉁이를 메고 대문 앞에 나가 있다.'); sr(); leadBtn('sj'); }; }
{ const sa = showAway; showAway = function(k){ const er = S.errs[k]; if (er && er.gather) return openOv(`<h3>${digName(k)}의 자리</h3>비어 있다. 대문 앞에 모여 있다.`); return sa(k); }; }

// ── ④ 대문 앞에 모임 → 가주가 열어 줌 ──
function gatherTick(){
  if (S.dig.gather || digOn() || !S.dig.pick || !packCount() || isNight()) return;
  const pk = S.dig.pick, lead = pk.lead && digLeader().includes(pk.lead) ? pk.lead : null, hands = pk.workers ? [] : pk.hands.filter(k => digHands().includes(k));
  if (!lead || (!pk.workers && hands.length < handsN()) || !pk.ok) return;
  if (!pk.at){ pk.at = Date.now(); save(); return; } if (Date.now() - pk.at < 2500) return;   // 쪽지를 닫고 잠깐 뒤
  startGather(lead, hands.concat(digAlso(pk, lead)), pk.workers ? handsN() : 0);
}
const workersOk = () => built('haeng') && !!S.worker;   // 행랑채에 일꾼이 있으면 조사단 손으로 쓸 수 있음
function startGather(lead, hands, workers){
  const team = [lead, ...hands], now = Date.now();
  team.forEach((k, i) => {
    const labk = k !== 'sj', sc = labk ? 'lab' : 'seogo', side = homeSide(k);
    const out = labk ? [side, [side[0], LC], [LAB_DOOR[0], LC], LAB_DOOR] : [side, [side[0], SGC], [DOOR_POS[0], SGC], DOOR_POS];
    const steps = [{ k:'up', sc }, ...walkPts(sc, out, k === lead ? 'bundle' : null)];
    if (labk) steps.push(...walkPts('seogo', [SG_DOOR, SG_IN, SG_HUB, [SG_HUB[0], SGC], [DOOR_POS[0], SGC], DOOR_POS]));
    steps.push(waitAt('gate', [-10 + i * (team.length > 4 ? 7 : 10), -12], [0, 1], 1e12, null, null, k === lead ? 'bundle' : null));
    S.errs[k] = { t0: now, dig: true, gather: true, home: true, lead: k === lead, steps };
  });
  S.dig.gather = { lead, hands, t0: now, workers: workers || 0 }; S.dig.pick = null; save();
  pushNote('<h3>쪽지</h3>' + vlet(['가주께.', `${team.map(gname).join('·')}${workers ? `과 일꾼 ${NUMW[workers]}` : ''}, 보퉁이를 메고`, '대문 앞에 모였습니다.', isNight() ? '해 뜨면 열어 주십시오.' : '대문을 열어 주시면 떠나겠습니다.'], (lead === 'ojr' ? '오정림' : '한서진') + ' 올림.', 'min(40vh,280px)'));   // 보퉁이가 대문 앞으로 간 것을 알림(11/7 시험자 제보 '보퉁이가 없어')
  if (typeof tlog === 'function') tlog('대문 앞에 모임: ' + team.map(digName).join('·'));
}
function digDepart(){
  const g = S.dig.gather; if (!g) return;
  const team = [g.lead, ...g.hands], now = Date.now(), pack = Object.assign({}, S.pack), food = pack.food === 'in';
  if (g.workers) pack.paper = '';   // 일꾼은 글을 몰라 글 있는 것에 손대지 않음
  const brave = {}; team.forEach(k => { brave[k] = fearOf(k) < FEAR_AT[2]; });
  const order = team.slice().sort((a, b) => fearOf(b) - fearOf(a));
  team.forEach(k => { const i = order.indexOf(k), steps = digSteps(k, (DIG_MS + i*DIG_GAP_MS + (brave[k] ? DIG_LATE_MS : 0)) * (food ? 1 : 0.5), i);
    const ai = steps.findIndex(st => st.k === 'wait' && st.sc === 'away'); let pre = 0; for (let j = 0; j < ai; j++) pre += stepDur(steps[j]);
    S.errs[k] = { t0: now - pre, dig: true, home: true, lead: k === g.lead, steps, done: ai }; });
  S.dig.cur = { lead: g.lead, hands: g.hands, t0: now, brave, back: [], pack, workers: g.workers || 0 }; S.dig.gather = null; S.dig.talked = false;
  if (typeof applyDest === 'function') applyDest(nextDest(pack), g.lead, g.hands);   // 지도에서 고른 곳(19_deep) — 11/1 전엔 이 길로 보내면 늘 여울이었음
  S.pack = {}; save();
  sDoor(); ERR_ACT.digLeave(g.lead);
  if (typeof tlog === 'function') tlog('발굴 떠남: ' + team.map(digName).join('·') + ' / 채비 ' + Object.keys(pack).filter(id => pack[id] === 'in').map(id => PACK[id].name).join('·'));
}
{ const gate = GATE_OBJ.find(o => o.id === 'gate'), c0 = gate.click; gate.click = () => {
    if (!S.dig.gather) return c0();
    const g = S.dig.gather, night = isNight();
    openOv(`<h3>대문</h3>${g.workers ? `대문 앞에 일꾼 ${NUMW[g.workers]}이 서 있다.` : `대문 앞에 ${NUMW[1 + g.hands.length]}이 서 있다.`} 보퉁이를 멘 ${digName(g.lead)}이 이쪽을 본다.<br>${night ? (g.dawn ? '밤이다. 해 뜨면 열어 주기로 했다.' : '밤이다. 밤에는 바닷가에 가지 않는다.') : '바람이 바다 쪽에서 분다.'}`
      + `<div style="text-align:center;margin-top:14px"><button class="btn rec" id="bOpenGate" style="color:var(--ink);border-color:#00000066">${night ? (g.dawn ? '들어간다' : '해 뜨면 열어 주겠다') : '대문을 열어 준다'}</button></div>`);
    document.getElementById('bOpenGate').addEventListener('click', ev => { ev.stopPropagation(); ov.classList.add('hidden');
      if (!night) digDepart(); else if (!g.dawn){ g.dawn = true; save(); } });
  }; }
function digStaleFix(){   // 남은 조사 심부름 치우기(11/7 시험자 제보 — 보퉁이가 사라져 다음 조사를 못 꾸림): 모임이 없는데 모임 심부름 · 떠난 사람 · 하루 넘은 조사 심부름
  for (const k of Object.keys(S.errs)){ const er = S.errs[k]; if (!er || !er.dig) continue;
    const s = k === 'sj' ? null : S.st[k], miss = er.steps.some(st => st.act === 'digMiss');
    if ((er.gather && !S.dig.gather) || (s && s.gone && !miss) || (!er.gather && Date.now() - er.t0 > 24 * 3600e3)){ delete S.errs[k]; save(); if (typeof tlog === 'function') tlog('남은 조사 심부름 치움: ' + k); } }
}
function workerBackTick(){   // 일꾼을 데려간 조사단이 다 돌아오면: 반장 쪽지 · 겁먹은 일꾼이 장터에 말을 퍼뜨림(19_bang 소문)
  const c = S.dig.cur; if (!c || !c.workers || c.workerNoted || digOn()) return;
  c.workerNoted = true; S.rumor = 'bad';
  S.rumors = (S.rumors || []).concat([['그 집 일꾼이 바다에서 무얼 봤다더라.', '그 집 서고에 다녀온 일꾼이 밤마다 헛소리를 한다더라.', '그 집 일은 품삯을 곱으로 줘도 안 간다더라.'][Math.floor(Math.random() * 3)]]).slice(-12);
  pushNote('<h3>쪽지</h3>' + vlet(['가주께.', '일꾼들은 물가에서 내내 떨었습니다.', '글이 적힌 것은 손도 대지 않으려 하여', '그대로 두고 왔습니다.', '돌아오는 길에 장터에서 말이 많았습니다.'], c.lead === 'ojr' ? '오정림 올림.' : '한서진 올림.', 'min(44vh,320px)'));
  save(); if (typeof tlog === 'function') tlog('일꾼 조사단 돌아옴 — 소문');
}
HOOK.tick.push(() => { if (S.stage !== 'room' || S.ended) return;
  digStaleFix(); workerBackTick();
  for (const id of Object.keys(PACK)) if (S.pack[id] === 'carry' && !S.errs.sj){ S.pack[id] = 'in'; if (id === 'map') S.loc.map = 'pack'; packFirstNote(); save(); }   // 심부름이 끊겼어도 넣은 것으로
  gatherTick();
  if (S.dig.gather && S.dig.gather.dawn && !isNight() && gameHour() >= 7) digDepart(); });        // 해 뜨면 저절로
OBJ.find(o => o.id === 'door').glow = () => !!(S.dig && S.dig.gather) && !isNight();   // 대문 앞에 모여 기다리는 동안 서고 문이 빛남(밤엔 해 뜨면 저절로 떠나니 안 빛남) ✳ 11/2
// 모여 선 사람의 인형 글(19_dig digGateDoll의 글을 모임 때만 바꿈)
{ const dd0 = digGateDoll; digGateDoll = function(k){ const d = dd0(k); if (!d._g){ d._g = true; const c0 = d.click;
    d.click = () => { const er = S.errs[k]; if (er && er.gather) return openOv(`<h3>${digName(k)}</h3>${er.lead ? '보퉁이를 메고 ' : ''}대문 앞에 서 있다. 가주가 문을 열어 주기를 기다린다.${isNight() ? '<br>밤이라 바닷가에는 가지 않는다.' : ''}`); c0(); }; } return d; }; }

// ── 돌아온 뒤: 채비에 따라 결과가 다름 (19_dig digResult를 이것으로) ──
digResult = function(){
  const cur = S.dig.cur, pack = cur.pack || { lamp:'in', food:'in', paper:'in', map:'in' }, first = !S.dig.n, lead = cur.lead;
  const lost = pack.map !== 'in' && (cur.lost != null ? cur.lost : (cur.lost = Math.random() < 0.5 * (typeof lostK === 'function' ? lostK() : 1)));   // 물길 읽기(19_tech)면 덜 헤맴
  if (S.loc && S.loc.map === 'pack') S.loc.map = S.mapWasAt || 'shelf';
  const L = [], late = Object.keys(cur.brave).filter(k => cur.brave[k]).map(digName);
  if (lost){ L.push('여울을 찾지 못했습니다.', '물길이 갈라지는 데서 한나절을 헤맸습니다.', '지도가 있어야겠습니다.'); }
  else {
    S.dig.n++; L.push('여울에 다녀왔습니다.');
    if (first){
      const finds = DIG_FINDS.map(f => f[0]).filter(id => pack.paper === 'in' || id !== 'wetleaf');
      S.dig.found = finds; S.dig.foundAt = Date.now();
      if (typeof seaGot === 'function') seaGot(finds);
      if (finds.includes('wetleaf') && lead === 'sj' && typeof wetEnd === 'function') S.wD = Math.max(S.wD || 0, Math.round(wetEnd() / 2));   // 한서진이 반장이면 젖은 장이 반쯤 풀려 옴(19_sea)
      L.push('물이 빠진 자리에서', `${['', '한', '두', '세'][finds.length] || finds.length} 가지를 주워 궤짝 곁에 두었습니다.`);
      if (pack.paper === 'in') L.push(lead === 'sj' ? '젖은 장의 글은 제가 조금 읽었습니다.' : '젖은 장은 서진 씨가 보셔야겠습니다.');
      else L.push('글이 적힌 젖은 장도 있었으나', '종이가 없어 그대로 두고 왔습니다.');
    } else if (pack.paper === 'in' && !(S.dig.found || []).includes('wetleaf')){         // 처음에 종이가 없어 두고 온 젖은 장을 이번엔 싸 옴
      S.dig.found = (S.dig.found || []).concat(['wetleaf']); S.dig.wetAt = Date.now(); if (typeof seaGot === 'function') seaGot(['wetleaf']); if (lead === 'sj' && typeof wetEnd === 'function') S.wD = Math.max(S.wD || 0, Math.round(wetEnd() / 2));
      L.push('지난번 두고 온 젖은 장을', '이번엔 종이에 싸 왔습니다.', S.relicBox ? '바다 궤에 넣어 두었습니다.' : '궤짝 곁에 두었습니다.');
    } else { S.sea = S.sea || { kelp:0, shell:0 }; S.sea.shell = (S.sea.shell || 0) + 2 + Math.floor(Math.random() * 3);
      L.push('이번엔 조개껍질뿐이었습니다.', ...(S.relicBox ? ['바다 궤에 넣어 두었습니다.'] : []), '물이 더 빠지는 날을 기다려야겠습니다.'); }
    if (pack.food !== 'in') L.push('찬이 없어 일찍 돌아왔습니다.');
    if (late.length) L.push(`${josa(late.join('·'), '은', '는')} 물속 깊이 들어가`, '늦게 나왔습니다.');
  }
  digNote(L, lead === 'sj' ? '한서진 올림.' : '오정림 올림.');
  S.dig.log = (S.dig.log || []).concat([{ t: Date.now(), lead, hands: cur.hands, late, first: first && !lost, lost, pack }]).slice(-10);
  // 10/11: '체험판은 여기까지' 문구는 뺌 — 이제 첫 엔딩(19_deep)까지 이어짐
  if (typeof tlog === 'function') tlog('발굴 돌아옴' + (lost ? '(허탕)' : first ? '(유물)' : ''));
};
// 시험용·구간 18: 과정을 건너뛰고 바로 보냄(채비 넷 다)
function digQuickSend(){
  const L = digLeader().length ? digLeader() : (S.rArrived ? ['sj'] : ['ojr']), H0 = digHands(), H = H0.length >= 2 ? H0 : genKeys().filter(k => S.st[k] && S.st[k].arr && !S.st[k].gone).slice(0, 2);
  if (!L.length || H.length < 2) return false;
  S.pack = { lamp:'in', food:'in', paper:'in', map:'in' }; S.dig.pick = null; S.dig.talked = false;
  startDig(L[0], H.slice(0, 2)); return true;
}

// 시험용 구간 18(20_main JUMPS) — 19_dig에서 옮겨 옴
if (S.digJump){ delete S.digJump;                                  // 시험용 구간 18: 꾸리기를 건너뛰고(digQuickSend, 19_gather) 첫 사람이 20초 뒤 대문 앞에(그다음 15초씩)
  if (digQuickSend()){ const cur = S.dig.cur;
    [cur.lead, ...cur.hands].forEach((k, i) => { const er = S.errs[k]; let pre = 0; for (const st of er.steps){ if (st.k === 'wait' && st.sc === 'gate') break; pre += stepDur(st); } er.t0 = Date.now() + 20000 + i*15000 - pre; });
    cur.t0 = Date.now() - DIG_MS + 20000; save(); } }
// 한서진의 마지막 쪽지: 끝 표시는 이제 발굴에서 돌아온 뒤에
readGo = function(){
  S.goRead = true; save();
  openOv('<h3>쪽지</h3>' + vlet(['가주께.', '사람이 늘었습니다.', '새로 온 이들도 손이 제법입니다.', '정림 씨가 차를 맡아 주니', '이제 바닷가에 가 볼 수 있겠습니다.', '날을 잡아 주십시오.', '', '채비는 문 곁에 두었습니다.'], '한서진 올림.'));
  if (typeof tlog === 'function') tlog('바닷가 쪽지');
};
