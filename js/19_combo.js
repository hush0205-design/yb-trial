'use strict';
// ───────── 유품·가훈 짝 (기획서 '게임의 깊이도' 줄 끝 "유품·가훈 조합(덱 짜기처럼)", 12/26 ✳) ─────────
// 새 대에 가훈을 고르면, 앞 대들이 남긴 유품(열쇠 빼고) 가운데 K.relicOut개만 서안에 꺼내 둠 — 나머지는 싸 두어 이 대엔 힘이 없음(S.relicOut, 19_rebirth relicOn).
// 가훈마다 어울리는 유품이 있음. 고를 때는 "먹빛이 같다"만 보이고, 그 짝으로 한 대를 살아 본 뒤에야(LINE.combo) 족보 말투 한 줄이 붙음.
const COMBO = [   // [가훈, 유품, 곱하는 것(gahunK·19_rebirth 기다림·19_money 녹봉 버팀), 살아 본 뒤의 한 줄]
  [0, 'mirror',     { mad: 0.8 },            '동경을 곁에 두고 믿지 않은 가주는 넋이 더디 흩어졌다.'],
  [0, 'pot_dry',    { fear: 0.85 },          '마른 찻주전자를 곁에 둔 가주는 손이 늦게 떨렸다.'],
  [1, 'lamp_brass', { fear: 0.8 },           '놋등잔 아래에서 덮을 것을 덮은 가주는 밤에도 덜 떨었다.'],
  [2, 'roster',     { appLate: 0.5 },        '명부를 펴 둔 서고엔 새 사람이 제때 왔다.'],
  [3, 'copies',     { copy: 1.3 },           '사본 묶음을 물려받은 가주는 사본 값을 더 받았다.'],
  [4, 'eye',        { hand: 1.5, mad: 1.3 }, '떼어낸 눈을 지닌 가주는 누구보다 빨리 넘겼다. 넋도 그만큼 빨리 흩어졌다.'],
  [4, 'glass',      { hand: 1.25 },          '수정 문진을 쥔 가주는 제 손이 더 빨랐다.'],
  [5, 'ledger',     { oweHold: 2 },          '장부를 펴 둔 집에서는 녹봉이 밀려도 사람들이 하루를 더 기다렸다.'],
  [6, 'map_open',   { read: 1.2 },           '지도를 펴 두고 본 것을 적은 가주는 글을 빨리 풀었다.'],
];
const comboNow = () => COMBO.filter(c => c[0] === S.gahun && relicOn(c[1]));
const comboK = k => comboNow().reduce((a, c) => a * (c[2][k] || 1), 1);   // 01_state gahunK에 곱함
const comboId = c => c[0] + '+' + c[1];
const comboNote = c => (LINE.combo || {})[comboId(c)] ? c[3] : '';
function comboLived(){ LINE.combo = LINE.combo || {}; const cs = comboNow(); for (const c of cs) LINE.combo[comboId(c)] = (LINE.combo[comboId(c)] || 0) + 1; return cs.map(c => c[3]); }   // 끝(19_rebirth endGame)

// ── 꺼내 둘 유품 고르기: 가훈 다음, 빗장 앞(20_main) — 셋이 안 넘으면 고를 것 없이 모두 꺼내 둠 ──
const relicBag = () => LINE.relics.filter(r => r !== 'key' && RELIC[r]);
function pickRelics(next){
  const bag = relicBag(); if (bag.length <= K.relicOut){ S.relicOut = null; return next(); }
  if (!S.relicOut) S.relicOut = [...bag].sort((a, b) => (LINE.relicOut || []).includes(b) - (LINE.relicOut || []).includes(a)).slice(0, K.relicOut);   // 처음엔 앞 대가 꺼내 두었던 것 그대로
  openOv('<h3>유품</h3>앞 대들이 남긴 것이 서안에 다 놓이지 않는다. ' + ['', '하나', '둘', '셋', '넷'][K.relicOut] + '만 꺼내 두고 나머지는 싸 둔다.<br><span style="font-size:12px;opacity:.6">싸 둔 것은 다음 대에 다시 꺼낼 수 있다.</span>'
    + bag.map(r => { const c = COMBO.find(x => x[0] === S.gahun && x[1] === r);
      return `<div class="brow rec${S.relicOut.includes(r) ? ' on' : ''}" data-ro="${r}"><span class="bdot">${S.relicOut.includes(r) ? '●' : '○'}</span><span class="bt">${RELIC[r].name}<span style="display:block;font-size:12px;font-weight:400;opacity:.7">${RELIC[r].desc}${c ? `<br><i>${comboNote(c) || '가훈 족자와 먹빛이 같다.'}</i>` : ''}</span></span></div>`; }).join('')
    + '<div style="text-align:center;margin-top:14px"><button class="btn rec" id="bRelicOut" style="color:var(--ink);border-color:#00000066">이대로 둔다</button></div>',
    () => { LINE.relicOut = S.relicOut; saveLine(); save(); next(); });
  ovBody.querySelectorAll('[data-ro]').forEach(el => el.addEventListener('click', ev => { ev.stopPropagation(); sPlace(); const r = el.dataset.ro;
    S.relicOut = S.relicOut.includes(r) ? S.relicOut.filter(x => x !== r) : S.relicOut.concat([r]).slice(-K.relicOut); save();   // 넷째를 고르면 맨 먼저 고른 것을 도로 쌈
    ovBody.querySelectorAll('[data-ro]').forEach(e => { const on = S.relicOut.includes(e.dataset.ro); e.classList.toggle('on', on); e.querySelector('.bdot').textContent = on ? '●' : '○'; }); }));
  document.getElementById('bRelicOut').addEventListener('click', ev => { ev.stopPropagation(); closeOv(); });
}
// 가훈 족자 곁: 가진 유품 가운데 어울리는 것이 있으면 한 줄(살아 본 짝이면 그 뒤에 적힌 말로)
document.querySelectorAll('.scroll').forEach(el => COMBO.filter(c => c[0] === +el.dataset.g && hasRelic(c[1])).forEach(c =>
  el.insertAdjacentHTML('beforeend', `<span class="gnote">${comboNote(c) || josa(RELIC[c[1]].name, '과', '와') + ' 먹빛이 같다.'}</span>`)));
