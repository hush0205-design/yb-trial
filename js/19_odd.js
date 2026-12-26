'use strict';
// ───────── 서랍·기이록·명부의 한 명 (기획서 18-1 · 코드 정리 설계 5절, 10/7) ─────────
// ① 서랍(기능): 새 '종류'의 기록이 처음 생길 때만 열림, 하루 한 번까지, 열어 보면 그날은 닫힘(시험자 "너무 잦아 낚인다").
//    섬뜩한 서랍(따로): 한 대에 두 번까지, 밤에 새 기록이 없는데 열려 있음 — 첫째는 빈 서랍, 둘째는 '안 계신 동안'에 낯선 한 장.
// ② 기이록: 숨은 것을 처음 알아챈(눌러 본) 순간 가주 글씨로 한 줄. 서안 곁 문서함에. 대를 넘어 남음(LINE.odd).
//    빛남·소식(실) 없음 — 찾는 건 플레이어의 눈. 다섯 줄마다 접힌 귀의 여백 글씨가 한 줄 더 읽힘(작은 보상, 쪽·돈 없음).
// ③ 명부의 한 명: 맨 끝 줄이 종이 결에 묻힐 만큼 흐림 → 누르면 하루 한 단계씩 진해짐(여섯 단계), 다 진해지면 낯선 글자가 풀림.
const ODD = [   // [id, 기이록 한 줄(가주의 글씨), 어려움]
  ['knock3', '밤에 문을 세 번 두드리는 소리. 나가 보니 아무도 없었다. 편지는 늘 두 번 두드린다.', '쉬움'],
  ['dust',   '오래 비운 서안의 먼지에 손가락 자국. 책 쪽으로 나 있었다.', '쉬움'],
  ['after',  '책을 덮었는데 읽던 줄이 눈앞에 남아 있었다. 손을 뻗으니 사라졌다.', '쉬움'],
  ['ear',    '접은 적 없는 장의 귀가 접혀 있었다. 여백에 다른 손의 글씨.', '보통'],
  ['cup13',  '아무도 앉지 않은 책상에 찻잔. 아직 따뜻했다.', '보통'],
  ['brush4', '붓걸이의 붓 하나는 쓴 적이 없는데 먹이 묻어 있다.', '보통'],
  ['drawer', '닫아 둔 문갑 서랍이 밤새 빠져나와 있었다.', '보통'],
  ['margin', '문진으로 비추니 여백에 아주 작은 글씨. 내 이름이 적혀 있었다.', '어려움'],
  ['rabbit', '지도 바다 끝, 문진으로만 보이는 두 글자 — 토끼.', '어려움'],
  ['roster13', '명부에 한 사람이 더 있다. 읽을 수 없는 이름.', '어려움'],
  ['named',  '내 이름을 내가 짓지 않았다. 족보에 먼저 적혀 있던 이름을 그대로 두었다.', '보통'],   // 둘째 대부터, 흐린 이름을 그대로 적으면(20_main)
  ['wetcoin', '박물관 상 위에 엽전 대신 젖은 조개껍데기. 받지 않았는데 두고 갔다.', '보통'],   // 11/3 19_museum
  ['prints',  '담 안쪽에 젖은 발자국. 발가락 사이가 넓었다.', '보통'],                         // 11/3 19_museum 빗장
  ['cupfull', '지원자에게 낸 차가 그대로 차 있었다. 식지도 않았다.', '어려움'],                 // 11/3 19_screen 살펴보기
  ['mapback', '지도를 접으면 겉면에 넉 자. 펴지 마라.', '어려움'],                             // 11/3 05_map
  ['warmstone', '바다에서 건져 온 돌이 며칠째 식지 않는다. 손바닥에 올리면 그림자가 하나 더 진다.', '보통'],   // 11/4 19_deep 바다 궤
  ['crawl',  '오래 비운 사이 서고 바닥에 무언가 기어간 자국. 나간 자국은 없었다.', '보통'],         // 11/4 19_imugi
  ['shed',   '구석의 허물. 당겨도 끝이 책장 밑에서 나오지 않는다.', '어려움'],                    // 11/4 19_imugi
  ['scale',  '바다 궤 바닥에 비늘 하나. 아궁이 재가 묻어 있었다.', '어려움'],                   // 11/4 흔적 조합(19_deep)
  ['norain',   '한서진의 일지에 비가 온다고 적혀 있다. 그날은 비가 오지 않았다.', '어려움'],
  ['pebble',   '닫아 둔 궤짝 안에 젖은 자갈. 서고에는 물이 없다.', '보통'],
  ['struck',   '족보의 먹줄 아래 아주 작은 글씨. 딸이 그었다.', '어려움'],
  ['vacant',   '아무도 앉지 않는 책상에 사본을 두었다. 아침마다 한 장씩 넘어가 있다.', '보통'],
  ['copyline', '별채 사본의 족보 장에 원본에 없는 이름. 다음 날엔 긁어낸 자국뿐이었다.', '보통'],
  ['lockdraw', '열린 적 없는 서랍 안에 내 글씨로 쓴 내 이름. 적은 기억이 없다.', '보통'],   // 이 여섯 줄은 12/26 19_scene2
];
const ODD_N = ODD.length;
const oddCount = () => Object.keys(LINE.odd || {}).filter(id => ODD.some(o => o[0] === id)).length;
function notice(id){
  LINE.odd = LINE.odd || {}; if (LINE.odd[id] || !ODD.some(o => o[0] === id)) return;
  LINE.odd[id] = Date.now(); saveLine();
  const n = oddCount();
  if (typeof tlog === 'function') tlog('알아챔: ' + id);
  if (n % 5 === 0 && typeof MARGIN !== 'undefined' && (S.margins || []).length < MARGIN.length){   // 다섯 줄마다: 여백 글씨 한 줄
    S.oddSlip = MARGIN[(S.margins || []).length]; save();                               // 창 대신: 다음에 책을 펴면 종잇조각이 끼어 있음(흐름 점검 10/8)
  }
}
const oddHtml = () => `<h3>기이록(奇異錄)</h3><div style="font-size:12px;opacity:.6;margin-bottom:8px">서고에서 본 이상한 것을 적어 두는 얇은 책. ${KCNT(ODD_N)} 줄 가운데 ${KCNT(oddCount())} 줄이 적혀 있다.</div>`
  + ODD.map(([id, line]) => LINE.odd && LINE.odd[id] ? `<div class="oddL">${line}</div>` : '<div class="oddL empty">　</div>').join('');

// ── 숨은 것들에 '알아챔'을 붙임 ──
{ const wd0 = wipeDust; wipeDust = function(){ wd0(); notice('dust'); }; }
foldEl.addEventListener('click', () => notice('ear'));
{ const gc = LAB_OBJ.find(o => o.id === 'ghostCup'), c0 = gc.click; gc.click = () => { c0(); notice('cup13'); }; }
afterEl.addEventListener('click', () => { if (afterEl.classList.contains('go')){ afterEl.classList.remove('go'); notice('after'); } });
{ const br = OBJ.find(o => o.id === 'brush'); br.click = () => { showItem('brush'); notice('brush4'); }; }   // 들일 때 저절로 뜨는 창은 빼고, 다시 눌러 볼 때만
{ const tl0 = toggleLoupe; toggleLoupe = function(){ tl0(); if (loupeOn && S.owned.glass && book.querySelector('.mg.seen')) notice('margin'); }; }
{ const pm0 = placeMapLoupe; placeMapLoupe = function(x, y){ pm0(x, y);                                        // 지도 원본 (1180,800) 둘레를 문진으로 비추면
    if (mapLoupeOn && Math.hypot(x * MAPW / mapW - 1195, y * MAPH / mapH - 796) < 40) notice('rabbit'); }; }
// 세 번 두드림: 두드린 뒤 1분 반 안에 대문으로 나가 보면
{ const g0 = goScene; goScene = function(sc){ g0(sc);
    if (sc === 'gate' && S.knock3At && Date.now() - S.knock3At < 90000){ S.knock3At = 0; save(); notice('knock3');
      setTimeout(() => queueOv('<h3>대문 밖</h3>아무도 없다. 골목 끝까지 비어 있다.<br>대문 문고리가 아직 흔들리고 있다.'), 800); } }; }

HOOK.tick.push(() => {                                        // 책이 지어 준 이름: 서고에 들어와 빗장까지 고른 뒤 조용할 때
  if (!S.bookNamed || S.stage !== 'room' || !S.mode || !ov.classList.contains('hidden')) return;
  S.bookNamed = false; save(); notice('named');
});

// ── 서랍: 새 '종류'의 기록에만, 하루 한 번 ──
const recKinds = () => [...new Set(buildRecs().map(r => r[0].split(' — ')[0].replace(/ \(.*\)$/, '')))];
{ const sl0 = showLibrary; showLibrary = function(){
    const ghost = !!S.libGhost;
    S.libKinds = recKinds(); S.libDay = dayKey(); S.libGhost = false; save();
    if (!ghost) return sl0();
    S.libGhostN = (S.libGhostN || 0) + 1; notice('drawer');
    if (S.libGhostN >= 2) S.awayLog = (S.awayLog || []).concat(['<h3>쪽지</h3>' + vlet([alienHtml(glyphs('가주께', 131)), alienHtml(glyphs('서랍을 닫지 마십시오', 132)), alienHtml(glyphs('아직 다 넣지 못했습니다', 133))], alienHtml(glyphs('올림', 134)), 'min(40vh,280px)')]).slice(-20);
    openOv(S.libGhostN >= 2 ? '<h3>문갑</h3>맨 아래 서랍이 빠져나와 있다. 새로 들어온 것은 없다.<br>그런데 \'안 계신 동안\' 쪽지 더미 맨 위에 못 보던 한 장이 얹혀 있다.<div class="rec" id="bLibGo" style="margin-top:12px;text-align:center;font-size:13px;opacity:.75">문갑을 살펴본다</div>'
                            : '<h3>문갑</h3>맨 아래 서랍이 빠져나와 있다.<br>비어 있다. 아무것도 넣은 적이 없는 서랍이다.<div class="rec" id="bLibGo" style="margin-top:12px;text-align:center;font-size:13px;opacity:.75">문갑을 살펴본다</div>');
    document.getElementById('bLibGo').addEventListener('click', ev => { ev.stopPropagation(); sl0(); });
  }; }
HOOK.tick.push((dt) => {                                      // 섬뜩한 서랍: 한 대에 두 번까지, 밤에
  if (S.stage !== 'room' || S.libGhost || (S.libGhostN || 0) >= 2 || !S.rArrived || !isNight() || S.D < T.door) return;
  if (S.libGhostDay === dayKey()) return;
  if (Math.random() < dt / K.libGhostSec){ S.libGhost = true; S.libGhostDay = dayKey(); save(); }    // 한밤에 몇 분에 한 번 꼴로 기회
});

// ── 명부의 한 명: 하루 한 단계씩 진해짐, 여섯 단계면 이름이 풀림 ──
const ROSTER_MAX = 6;
function rosterGhostHtml(n){
  const g = Math.min(ROSTER_MAX, LINE.rosterGhost || 0), op = (0.06 + 0.15 * g).toFixed(2);
  const name = g >= ROSTER_MAX ? '守津(수진)' : alienHtml(glyphs('누구인가', 77 + n));
  return `<br><span class="rec" id="rosterGhost" style="opacity:${op};cursor:pointer">${n}. ${name} — ${g >= ROSTER_MAX ? '필경사' : alienHtml(glyphs('필경사', 91))}</span>`;
}
{ const sr0 = showRoster; showRoster = function(){
    sr0();
    const html = ovBody.innerHTML, i = html.lastIndexOf('<br>'); if (i < 0) return;
    const n = (S.rArrived ? 1 : 0) + allKeys().filter(arrived).length + 1;
    ovBody.innerHTML = html.slice(0, i) + rosterGhostHtml(n) + html.slice(html.indexOf('<div class="close">'));
    ovBody.querySelector('.close').addEventListener('click', ev => { ev.stopPropagation(); closeOv(); });
    if (S.rosterMv){ const e = document.getElementById('rosterGhost'), br = [...ovBody.querySelectorAll('br')].filter(b => b.parentNode === e.parentNode), at = br[S.rosterMv % br.length]; if (at && at !== e.previousElementSibling){ const own = e.previousElementSibling; at.before(own, e); } }   // 광기가 깊으면 자리를 옮김
    document.getElementById('rosterGhost').addEventListener('click', ev => { ev.stopPropagation();
      if (myMad() >= K.rosterMoveAt){ S.rosterMv = (S.rosterMv || 0) + 1; save(); notice('roster13'); return showRoster(); }
      if (S.rosterDay !== dayKey() && (LINE.rosterGhost || 0) < ROSTER_MAX){ S.rosterDay = dayKey(); LINE.rosterGhost = (LINE.rosterGhost || 0) + 1; saveLine(); save(); }
      notice('roster13'); showRoster(); });
  }; }

// ── 다섯 줄 보상: 다음에 책을 펴면 장 사이에 종잇조각이 끼어 있음(눌러 읽음 → 여백에서 찾은 글씨) ──
const slipEl = document.createElement('div'); slipEl.id = 'oddSlip'; book.appendChild(slipEl);
setInterval(() => slipEl.classList.toggle('on', bookOpen && !!S.oddSlip), 700);
slipEl.addEventListener('click', e => { e.stopPropagation(); if (!S.oddSlip) return;
  const line = S.oddSlip; S.margins = (S.margins || []).concat([line]); S.oddSlip = null; save(); slipEl.classList.remove('on'); sFlip();
  openOv(`<h3>종잇조각</h3>장 사이에 접힌 종잇조각이 끼어 있었다.<br><br><span style="color:#6a2a16;font-style:italic">${line}</span>`); });
