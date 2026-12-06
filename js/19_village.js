'use strict';
// ───────── 아랫마을 갈두포 지도 첫 판 (기획서 💡 '마을 지도와 거래' 추천 순서 1: 네 곳 + 5일장, 12/6) ─────────
// 가옥도 아래 '앞길 끝'으로 펼침. 장터(장날에만 정직한 차를 삼) · 세책점 · 주막(소문) · 포구(물때).
// 섬뜩한 것 둘: 소문이 나쁘면 마을 집 대문이 닫혀 그려짐 · 밤에 펴면 바닷가 집이 바다 궤 수만큼 먹으로 지워져 있음.
const VL_SPOT = { market:[190, 268, 1.15, '장터'], books:[452, 262, 1.1, '세책점'], inn:[300, 352, 1.15, '주막'], port:[486, 430, 1.1, '포구'] };
const VL_HOUSE = [[96, 330], [140, 392], [236, 410], [372, 300], [560, 340], [404, 446], [560, 458]];   // 마을 집(앞 셋은 윗마을, 뒤는 바닷가)
const vlMarket = () => dayKey() % K.villEvery === 0;
const vlNext = () => ['', '하루', '이틀', '사흘', '나흘', '닷새'][(K.villEvery - dayKey() % K.villEvery) % K.villEvery] || '며칠';
function vlDraw(){
  const c = document.createElement('canvas'); c.width = HM_W; c.height = HM_H; const g = c.getContext('2d'), r = rng(213), night = isNight();
  oldPaper(g, HM_W, HM_H, r);
  [[90, 120, 80, 70], [260, 110, 90, 95], [430, 116, 90, 85], [590, 124, 70, 60]].forEach(([x, y, w, h]) => inkMount(g, r, x, y, w, h, 1));
  g.strokeStyle = 'rgba(150,120,80,.5)'; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(320, 140); g.quadraticCurveTo(250, 250, 300, 330); g.quadraticCurveTo(360, 400, 470, 440); g.stroke(); g.lineCap = 'butt';   // 윗길(서고 집) → 주막 → 포구
  g.fillStyle = 'rgba(110,150,170,.45)'; g.beginPath(); g.moveTo(0, 470); for (let x = 0; x <= HM_W; x += 10) g.lineTo(x, 470 + Math.sin(x / 60) * 10 - (x > 380 ? (x - 380) * 0.18 : 0)); g.lineTo(HM_W, HM_H); g.lineTo(0, HM_H); g.closePath(); g.fill();   // 바다
  g.strokeStyle = 'rgba(70,90,100,.35)'; g.lineWidth = 0.9; for (let k = 0; k < 18; k++){ const wx = 16 + k * 36 + r() * 8; g.beginPath(); g.arc(wx, 500 + r() * 24, 7, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); }
  for (let k = 0; k < 3; k++){ const bx = 520 + k * 34, by = 476 - k * 5; g.fillStyle = 'rgba(80,52,30,.85)'; g.beginPath(); g.moveTo(bx - 12, by); g.lineTo(bx + 12, by); g.lineTo(bx + 8, by + 6); g.lineTo(bx - 8, by + 6); g.closePath(); g.fill(); }   // 나룻배
  const shut = S.rumor === 'bad', gone = night ? Math.min(4, typeof seaCount === 'function' ? seaCount() : 0) : 0;
  VL_HOUSE.forEach(([x, y], i) => { const sea = i >= 3, ink = sea && i - 3 < gone;
    if (ink){ g.fillStyle = 'rgba(16,12,10,.92)'; g.beginPath(); g.ellipse(x, y - 10, 30, 16, 0, 0, Math.PI * 2); g.fill(); return; }   // 먹으로 지워진 집
    hmSide(g, x, y, 0.95, 46, {});
    if (shut){ g.fillStyle = 'rgba(30,20,12,.9)'; g.fillRect(x - 4, y - 12, 8, 12); } });
  for (const [x, y, s] of Object.values(VL_SPOT)) hmHouse(g, x, y, s, 58, { lit: night, low: true });
  if (vlMarket() && !night) for (let k = 0; k < 5; k++){ g.fillStyle = 'rgba(176,60,40,.75)'; g.fillRect(150 + k * 18, 286, 12, 6); }   // 장날 차일
  if (night){ g.save(); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(18,22,40,.42)'; g.fillRect(0, 0, HM_W, HM_H); g.restore(); }
  tornEdge(g, HM_W, HM_H, r, 10, [[0, 300, 40, 12]], [[HM_W, 0, 22]]);
  return c.toDataURL();
}
function showVillage(){
  const night = isNight(), cell = (id, sub) => { const [x, y, s, nm] = VL_SPOT[id];
    return `<div class="hmCell hmSpot have" data-vl="${id}" style="left:${(x / HM_W * 100).toFixed(2)}%;top:${((y - 58 * s) / HM_H * 100).toFixed(2)}%;height:${(80 * s / HM_H * 100).toFixed(2)}%"><b>${nm}</b><span>${sub}</span></div>`; };
  openOv(hmBack(`<h3>갈두포(葛頭浦)</h3><div style="font-size:12px;opacity:.6;margin-bottom:6px">앞길 끝에서 내려다본 아랫마을. 가옥도와 같은 붓이다.</div>`
    + `<div class="hmap hmPic${night ? ' night' : ''}" style="background-image:url(${vlDraw()})">`
    + cell('market', vlMarket() ? '장날' : `${vlNext()} 뒤 장`) + cell('books', '') + cell('inn', night ? '불이 켜져 있다' : '') + cell('port', '') + '</div>'));
  ovBody.querySelectorAll('[data-vl]').forEach(el => el.addEventListener('click', ev => { ev.stopPropagation(); vlClick(el.dataset.vl); }));
  hmBind({});
}
const vlBack = html => html + '<div class="rec" id="bVlBack" style="margin-top:12px;text-align:center;font-size:13px;opacity:.7">← 갈두포로</div>';
const vlBind = () => { const b = document.getElementById('bVlBack'); if (b) b.addEventListener('click', ev => { ev.stopPropagation(); showVillage(); }); };
function vlClick(id){
  if (id === 'market'){
    if (!vlMarket()) return openOv(vlBack(`<h3>장터</h3>장이 서지 않았다. 빈 차일 기둥만 서 있다.<br>장은 닷새마다 선다. 다음 장은 ${vlNext()} 뒤.`)), vlBind();
    const n = S.tea || 0, v = n * K.villTea;
    openOv(vlBack(`<h3>장터 — 장날</h3>사람이 많다. 차 장수가 우리 집 차를 알아본다.<br><br>정직한 차 ${n}근` + (n ? ` — ${fmtM(v)}에 사겠다 한다.<div style="text-align:center;margin-top:10px">${hb('bVlTea', '차를 판다')}</div>` : '. 팔 것이 없다.')));
    const b = document.getElementById('bVlTea'); if (b) b.addEventListener('click', ev => { ev.stopPropagation(); S.tea = 0; S.money = (S.money || 0) + v; ledger(`장날에 정직한 차 ${n}근을 팖 — ${fmtM(v)}`); save(); vlClick('market'); });
    return vlBind();
  }
  if (id === 'books') return openOv(vlBack('<h3>세책점</h3>책을 빌려주고 베낀 책을 사들이는 집. 우리 집에 드나드는 거간이 이 집 사람이다.<br>' + ((S.copies || []).length ? '주인이 사본은 거간 편에 보내라 한다.' : '주인이 서고 집 책은 언제 나오느냐고 묻는다.'))), vlBind();
  if (id === 'inn') return openOv(vlBack('<h3>주막</h3>' + (S.rumor === 'bad' ? '서고 집 얘기가 나오자 주모가 말을 돌린다. 마루에 앉았던 사람들이 일어선다.' : S.rumor === 'good' ? '서고 집에서는 사람을 잘 대해 준다는 말이 돈다. 일을 찾는 사람이 묻는다.' : '주막은 조용하다. 서고 집 얘기를 하는 사람은 없다.'))), vlBind();
  const lo = K.tideLow % 12;
  openOv(vlBack(`<h3>포구</h3>나룻배 세 척이 매여 있다. 물이 가장 빠지는 때는 ${lo || 12}시와 ${lo + 12}시 무렵이라 한다.` + (typeof seaCount === 'function' && seaCount() ? '<br>물가 사람들이 우리 집 쪽을 본다.' : '')
    + (S.mapFound ? `<div style="text-align:center;margin-top:10px">${hb('bVlSea', '바다 지도를 펼친다')}</div>` : '')));   // 세 겹의 지도: 가옥도 → 갈두포 → 바다(05_map)
  const sb = document.getElementById('bVlSea'); if (sb) sb.addEventListener('click', ev => { ev.stopPropagation(); closeOv(); openMap(); });
  vlBind();
}
HOOK.ov.push(() => { const h = ovBody.querySelector('h3'); if (!h || h.textContent !== '가옥도(家屋圖)') return;
  const pic = ovBody.querySelector('.hmap'); if (!pic) return;
  pic.insertAdjacentHTML('afterend', '<div class="rec" id="bVillage" style="margin-top:8px;text-align:center;font-size:13px">앞길 끝 — 아랫마을로 →</div>');
  document.getElementById('bVillage').addEventListener('click', ev => { ev.stopPropagation(); showVillage(); });
});
